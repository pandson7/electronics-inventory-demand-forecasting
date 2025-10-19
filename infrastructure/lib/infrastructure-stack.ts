import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import * as path from 'path';

export class InfrastructureStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '101820251935';

    // S3 bucket for data uploads
    const dataBucket = new s3.Bucket(this, `ForecastDataBucket-${suffix}`, {
      bucketName: `forecast-data-${suffix}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST, s3.HttpMethods.PUT],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }]
    });

    // DynamoDB tables for MVP
    const productsTable = new dynamodb.Table(this, `ProductsTable-${suffix}`, {
      tableName: `products-${suffix}`,
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    const salesTable = new dynamodb.Table(this, `SalesTable-${suffix}`, {
      tableName: `sales-${suffix}`,
      partitionKey: { name: 'product_id', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sale_date', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    const forecastsTable = new dynamodb.Table(this, `ForecastsTable-${suffix}`, {
      tableName: `forecasts-${suffix}`,
      partitionKey: { name: 'product_id', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'forecast_date', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    // Lambda layer for dependencies
    const dependenciesLayer = new lambda.LayerVersion(this, `ForecastDependencies-${suffix}`, {
      code: lambda.Code.fromAsset(path.join(__dirname, '../../lambda-layer')),
      compatibleRuntimes: [lambda.Runtime.NODEJS_18_X],
      description: 'Dependencies for forecast API'
    });

    // Lambda execution role
    const lambdaRole = new iam.Role(this, `ForecastLambdaRole-${suffix}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:Scan'],
              resources: [
                productsTable.tableArn,
                salesTable.tableArn,
                forecastsTable.tableArn
              ]
            }),
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['s3:GetObject', 's3:PutObject'],
              resources: [`${dataBucket.bucketArn}/*`]
            })
          ]
        })
      }
    });

    // Data initialization Lambda
    const initFunction = new lambda.Function(this, `InitDataFunction-${suffix}`, {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      layers: [dependenciesLayer],
      code: lambda.Code.fromInline(`
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

const PRODUCTS_TABLE = '${productsTable.tableName}';
const SALES_TABLE = '${salesTable.tableName}';

exports.handler = async (event) => {
  try {
    // Insert sample products
    const products = [
      { id: '1', name: 'iPhone 15', category: 'Smartphones', current_stock: 50 },
      { id: '2', name: 'Samsung Galaxy S24', category: 'Smartphones', current_stock: 30 },
      { id: '3', name: 'MacBook Pro', category: 'Laptops', current_stock: 20 },
      { id: '4', name: 'iPad Air', category: 'Tablets', current_stock: 40 }
    ];
    
    for (const product of products) {
      await dynamodb.put({ TableName: PRODUCTS_TABLE, Item: product }).promise();
    }
    
    // Generate sample sales history with seasonality
    const today = new Date();
    for (let i = 90; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      for (const product of products) {
        // Add seasonality - higher sales in Nov-Dec, lower in Jan-Feb
        const month = date.getMonth();
        let seasonalMultiplier = 1;
        if (month >= 10 || month <= 1) seasonalMultiplier = 1.5;
        if (month >= 5 && month <= 7) seasonalMultiplier = 0.8;
        
        const baseSales = Math.floor(Math.random() * 10) + 1;
        const quantity = Math.floor(baseSales * seasonalMultiplier);
        
        await dynamodb.put({
          TableName: SALES_TABLE,
          Item: {
            product_id: product.id,
            sale_date: dateStr,
            quantity: quantity
          }
        }).promise();
      }
    }
    
    return { statusCode: 200, body: JSON.stringify({ message: 'Data initialized successfully' }) };
  } catch (error) {
    console.error('Error:', error);
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
      `),
      role: lambdaRole,
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
        SALES_TABLE: salesTable.tableName,
      },
      timeout: cdk.Duration.minutes(5)
    });

    // API Lambda function
    const apiFunction = new lambda.Function(this, `ForecastAPI-${suffix}`, {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      layers: [dependenciesLayer],
      code: lambda.Code.fromInline(`
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

const PRODUCTS_TABLE = '${productsTable.tableName}';
const SALES_TABLE = '${salesTable.tableName}';
const FORECASTS_TABLE = '${forecastsTable.tableName}';

async function generateForecast(productId, historicalData) {
  const avgDemand = historicalData.reduce((sum, sale) => sum + sale.quantity, 0) / historicalData.length;
  const forecast = [];
  
  for (let i = 1; i <= 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const month = date.getMonth();
    
    // Apply seasonality
    let seasonalMultiplier = 1;
    if (month >= 10 || month <= 1) seasonalMultiplier = 1.3;
    if (month >= 5 && month <= 7) seasonalMultiplier = 0.9;
    
    const demand = Math.max(1, Math.floor(avgDemand * seasonalMultiplier * (0.8 + Math.random() * 0.4)));
    const confidence = 0.75 + Math.random() * 0.2;
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      demand,
      confidence: Math.round(confidence * 100) / 100
    });
  }
  
  return forecast;
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
  };
  
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }
  
  try {
    const path = event.path;
    const method = event.httpMethod;
    
    if (path === '/products' && method === 'GET') {
      const result = await dynamodb.scan({ TableName: PRODUCTS_TABLE }).promise();
      return { statusCode: 200, headers, body: JSON.stringify(result.Items) };
    }
    
    if (path === '/products' && method === 'POST') {
      const { name, category, current_stock } = JSON.parse(event.body);
      const id = Date.now().toString();
      const item = { id, name, category, current_stock };
      
      await dynamodb.put({ TableName: PRODUCTS_TABLE, Item: item }).promise();
      return { statusCode: 201, headers, body: JSON.stringify({ id }) };
    }
    
    if (path.startsWith('/forecast/') && method === 'POST') {
      const productId = path.split('/')[2];
      
      const salesResult = await dynamodb.query({
        TableName: SALES_TABLE,
        KeyConditionExpression: 'product_id = :pid',
        ExpressionAttributeValues: { ':pid': productId },
        ScanIndexForward: false,
        Limit: 90
      }).promise();
      
      const forecast = await generateForecast(productId, salesResult.Items);
      
      // Store forecast
      for (const prediction of forecast) {
        await dynamodb.put({
          TableName: FORECASTS_TABLE,
          Item: {
            product_id: productId,
            forecast_date: prediction.date,
            predicted_demand: prediction.demand,
            confidence_level: prediction.confidence
          }
        }).promise();
      }
      
      return { statusCode: 200, headers, body: JSON.stringify(forecast) };
    }
    
    if (path.startsWith('/forecast/') && method === 'GET') {
      const productId = path.split('/')[2];
      
      const result = await dynamodb.query({
        TableName: FORECASTS_TABLE,
        KeyConditionExpression: 'product_id = :pid',
        ExpressionAttributeValues: { ':pid': productId },
        ScanIndexForward: true
      }).promise();
      
      return { statusCode: 200, headers, body: JSON.stringify(result.Items) };
    }
    
    return { statusCode: 404, headers, body: JSON.stringify({ error: 'Not found' }) };
  } catch (error) {
    console.error('Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
};
      `),
      role: lambdaRole,
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
        SALES_TABLE: salesTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName,
        BUCKET_NAME: dataBucket.bucketName
      },
      timeout: cdk.Duration.seconds(30)
    });

    // API Gateway
    const api = new apigateway.RestApi(this, `ForecastRestAPI-${suffix}`, {
      restApiName: `forecast-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      }
    });

    const integration = new apigateway.LambdaIntegration(apiFunction);
    api.root.addProxy({ defaultIntegration: integration });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL'
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: dataBucket.bucketName,
      description: 'S3 Bucket for data uploads'
    });

    new cdk.CfnOutput(this, 'InitFunctionName', {
      value: initFunction.functionName,
      description: 'Data initialization function name'
    });
  }
}
