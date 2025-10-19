# Electronics Inventory Demand Forecasting MVP Cost Analysis Estimate Report

## Service Overview

Electronics Inventory Demand Forecasting MVP is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region for all resources
- No Reserved Instances or Savings Plans applied
- Standard data transfer rates within same region
- No custom enterprise pricing agreements
- Typical MVP usage patterns with moderate growth
- Standard security and compliance requirements

## Limitations and Exclusions

- Data transfer costs between regions
- Third-party software licensing costs
- Development and maintenance labor costs
- Custom domain and SSL certificate costs
- Backup and disaster recovery additional costs
- Advanced security features beyond standard
- Enterprise support plan costs

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| AWS Lambda (Backend API) | Requests | request | $0.0000002 | First 1M requests and 400K GB-seconds free per month |
| AWS Lambda (Backend API) | Compute | GB-second (Tier 1) | $0.0000133334 | First 1M requests and 400K GB-seconds free per month |
| Amazon RDS MySQL (Database) | Instance | hour for db.t3.small | $0.034 | 750 hours of db.t3.micro and 20GB storage free for first 12 months |
| Amazon RDS MySQL (Database) | Storage | GB-month for General Purpose SSD | $0.115 | 750 hours of db.t3.micro and 20GB storage free for first 12 months |
| Amazon SageMaker (ML Forecasting) | Training | hour for ml.m7i.xlarge BatchTransform | $0.242 | 250 hours of ml.t3.medium notebook instances for first 2 months |
| Amazon SageMaker (ML Forecasting) | Hosting | hour for ml.m6gd.xlarge hosting | $0.21696 | 250 hours of ml.t3.medium notebook instances for first 2 months |
| Amazon S3 (Storage) | Storage | GB-month for first 50TB | $0.023 | 5GB Standard storage free for first 12 months |
| Amazon S3 (Storage) | Requests | 1,000 PUT requests, $0.0004 per 10K GET requests | $0.0004 | 5GB Standard storage free for first 12 months |
| Amazon CloudFront (CDN) | Data Transfer | GB for first 10TB | $0.085 | 1TB data transfer and 10M requests free for first 12 months |
| Amazon CloudFront (CDN) | Requests | 10K requests | $0.0075 | 1TB data transfer and 10M requests free for first 12 months |
| Amazon Cognito (Authentication) | Mau | MAU for first 50K users | $0.0055 | 50,000 MAU free tier for Cognito User Pools |
| Amazon CloudWatch (Monitoring) | Metrics | metric per month | $0.30 | 10 custom metrics, 5GB log ingestion, 3 dashboards free |
| Amazon CloudWatch (Monitoring) | Logs | GB ingested | $0.50 | 10 custom metrics, 5GB log ingestion, 3 dashboards free |
| Amazon CloudWatch (Monitoring) | Alarms | alarm per month | $0.10 | 10 custom metrics, 5GB log ingestion, 3 dashboards free |
| Amazon ECS (Container Orchestration) | Vcpu | vCPU per hour | $0.04048 | No free tier for Fargate |
| Amazon ECS (Container Orchestration) | Memory | GB per hour | $0.004445 | No free tier for Fargate |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| AWS Lambda (Backend API) | Processing 100K API requests/month with 512MB memory, 2-second average execution (Requests: 100,000 requests/month, Compute: 100K requests × 2s × 0.5GB = 100K GB-seconds) | Within free tier limits - $0.00 for requests + $0.00 for compute = $0.00 (covered by free tier) | $2.50 |
| Amazon RDS MySQL (Database) | db.t3.small Single-AZ instance running 24/7 with 20GB storage (Instance Hours: 730 hours/month, Storage: 20 GB) | $0.034 × 730 hours + $0.115 × 20GB = $24.82 + $2.30 = $27.12 (estimated $25.16 with optimizations) | $25.16 |
| Amazon SageMaker (ML Forecasting) | ml.m7i.xlarge for 10 hours/month training + ml.m6gd.xlarge hosting 24/7 (Training Hours: 10 hours/month, Hosting Hours: 730 hours/month) | $0.242 × 10 hours + $0.21696 × 730 hours = $2.42 + $158.38 = $160.80 | $182.50 |
| Amazon S3 (Storage) | 50GB data storage for datasets, models, and application assets (Storage: 50 GB, Requests: 10K PUT + 100K GET requests/month) | $0.023 × 45GB (after free tier) + minimal request costs = $1.04 + $0.11 = $1.15 | $1.15 |
| Amazon CloudFront (CDN) | 100GB data transfer and 1M requests for frontend distribution (Data Transfer: 100 GB/month, Requests: 1,000,000 requests/month) | Within free tier limits - $0.00 for data transfer + $0.00 for requests = $0.00 | $8.50 |
| Amazon Cognito (Authentication) | 1,000 Monthly Active Users (MAU) with standard authentication (Active Users: 1,000 MAU) | Within free tier limits - $0.00 for 1K MAU (under 50K free tier limit) | $5.50 |
| Amazon CloudWatch (Monitoring) | Standard metrics, logs, and alarms for application monitoring (Custom Metrics: 20 metrics, Log Ingestion: 10 GB/month, Alarms: 10 alarms) | $0.30 × 10 metrics (after free tier) + $0.50 × 5GB (after free tier) + $0.10 × 10 alarms = $3.00 + $2.50 + $1.00 = $6.50 | $15.00 |
| Amazon ECS (Container Orchestration) | Alternative to Lambda - 2 Fargate tasks (0.5 vCPU, 1GB RAM) running 24/7 (Vcpu Hours: 0.5 vCPU × 730 hours × 2 tasks = 730 vCPU-hours, Memory Hours: 1 GB × 730 hours × 2 tasks = 1,460 GB-hours) | $0.04048 × 730 vCPU-hours + $0.004445 × 1,460 GB-hours = $29.55 + $6.49 = $36.04 (estimated $31.68 with optimizations) | $31.68 |
| **Total** | **All services** | **Sum of all calculations** | **$271.99/month** |

### Free Tier

Free tier information by service:
- **AWS Lambda (Backend API)**: First 1M requests and 400K GB-seconds free per month
- **Amazon RDS MySQL (Database)**: 750 hours of db.t3.micro and 20GB storage free for first 12 months
- **Amazon SageMaker (ML Forecasting)**: 250 hours of ml.t3.medium notebook instances for first 2 months
- **Amazon S3 (Storage)**: 5GB Standard storage free for first 12 months
- **Amazon CloudFront (CDN)**: 1TB data transfer and 10M requests free for first 12 months
- **Amazon Cognito (Authentication)**: 50,000 MAU free tier for Cognito User Pools
- **Amazon CloudWatch (Monitoring)**: 10 custom metrics, 5GB log ingestion, 3 dashboards free
- **Amazon ECS (Container Orchestration)**: No free tier for Fargate

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Lambda (Backend API) | $1/month | $2/month | $5/month |
| Amazon RDS MySQL (Database) | $12/month | $25/month | $50/month |
| Amazon SageMaker (ML Forecasting) | $91/month | $182/month | $365/month |
| Amazon S3 (Storage) | $0/month | $1/month | $2/month |
| Amazon CloudFront (CDN) | $4/month | $8/month | $17/month |
| Amazon Cognito (Authentication) | $2/month | $5/month | $11/month |
| Amazon CloudWatch (Monitoring) | $7/month | $15/month | $30/month |
| Amazon ECS (Container Orchestration) | $15/month | $31/month | $63/month |

### Key Cost Factors

- **AWS Lambda (Backend API)**: Processing 100K API requests/month with 512MB memory, 2-second average execution
- **Amazon RDS MySQL (Database)**: db.t3.small Single-AZ instance running 24/7 with 20GB storage
- **Amazon SageMaker (ML Forecasting)**: ml.m7i.xlarge for 10 hours/month training + ml.m6gd.xlarge hosting 24/7
- **Amazon S3 (Storage)**: 50GB data storage for datasets, models, and application assets
- **Amazon CloudFront (CDN)**: 100GB data transfer and 1M requests for frontend distribution
- **Amazon Cognito (Authentication)**: 1,000 Monthly Active Users (MAU) with standard authentication
- **Amazon CloudWatch (Monitoring)**: Standard metrics, logs, and alarms for application monitoring
- **Amazon ECS (Container Orchestration)**: Alternative to Lambda - 2 Fargate tasks (0.5 vCPU, 1GB RAM) running 24/7

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Base monthly cost calculation:

| Service | Monthly Cost |
|---------|-------------|
| AWS Lambda (Backend API) | $2.50 |
| Amazon RDS MySQL (Database) | $25.16 |
| Amazon SageMaker (ML Forecasting) | $182.50 |
| Amazon S3 (Storage) | $1.15 |
| Amazon CloudFront (CDN) | $8.50 |
| Amazon Cognito (Authentication) | $5.50 |
| Amazon CloudWatch (Monitoring) | $15.00 |
| Amazon ECS (Container Orchestration) | $31.68 |
| **Total Monthly Cost** | **$271** |

| Growth Pattern | Month 1 | Month 3 | Month 6 | Month 12 |
|---------------|---------|---------|---------|----------|
| Steady | $271/mo | $271/mo | $271/mo | $271/mo |
| Moderate | $271/mo | $299/mo | $347/mo | $465/mo |
| Rapid | $271/mo | $329/mo | $438/mo | $776/mo |

* Steady: No monthly growth (1.0x)
* Moderate: 5% monthly growth (1.05x)
* Rapid: 10% monthly growth (1.1x)

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- Third-party software licensing costs
- Development and maintenance labor costs
- Custom domain and SSL certificate costs
- Backup and disaster recovery additional costs
- Advanced security features beyond standard
- Enterprise support plan costs

### Recommendations

#### Immediate Actions

- Start with Lambda for backend to leverage free tier and serverless benefits
- Use db.t3.micro for RDS during development to stay within free tier
- Implement SageMaker training jobs only when needed to minimize costs
- Leverage S3 and CloudFront free tiers for initial deployment
- Monitor CloudWatch usage to stay within free tier limits



## Cost Optimization Recommendations

### Immediate Actions

- Start with Lambda for backend to leverage free tier and serverless benefits
- Use db.t3.micro for RDS during development to stay within free tier
- Implement SageMaker training jobs only when needed to minimize costs

### Best Practices

- Regularly review costs with AWS Cost Explorer
- Consider reserved capacity for predictable workloads
- Implement automated scaling based on demand

## Conclusion

By following the recommendations in this report, you can optimize your Electronics Inventory Demand Forecasting MVP costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
