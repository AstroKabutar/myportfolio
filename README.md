# myportfolio infra (job/cheap-infra)

Terraform for the portfolio's AWS side. The site itself runs on Amplify
Hosting or Vercel (not managed here); it reads everything below from env vars.
Same layout as kabutar-stream's `job/cheap-infra`: one folder per layer, local
state in `terraform-state/`, `terraform_remote_state` between layers.

```
AWS_Services/s3          private media bucket (photos, video), versioning
AWS_Services/cloudfront  imported existing distribution, OAC, bucket policy,
                         optional Route 53 aliases (reads the bucket from s3's state)
AWS_Services/bedrock     IAM user limited to one model + Bedrock API key (no expiry)
terraform-state/         local state files (gitignored: this repo is public)
infra.sh                 menu: pick action, then layer
```

## Before apply

1. `AWS_Services/cloudfront/vars.tf`: replace the `CDN` placeholder in
   `cloudfront_distribution_id` with the distribution's ID.
2. Same file: set `aliases`, `acm_certificate_arn`, `web_acl_id`,
   `route53_hosted_zone_id` to match the distribution, or leave them
   null/empty for a plain `*.cloudfront.net` one. Run plan first: anything the
   distribution has that these don't is removed on apply.
3. `AWS_Services/s3/vars.tf`: check `bucket_name` is free.
4. Bedrock: call the model once from the console playground (or CLI) with an
   admin user in `ap-south-1`, so the account is subscribed to it before the
   limited key uses it.

## Order

```sh
./infra.sh   # apply -> AWS_Services/s3
./infra.sh   # apply -> AWS_Services/cloudfront
./infra.sh   # apply -> AWS_Services/bedrock
```

## App env vars (Amplify/Vercel)

```sh
cd AWS_Services/cloudfront && terraform output -raw cloudfront_domain_name   # NEXT_PUBLIC_CDN_URL=https://<this>
cd AWS_Services/bedrock    && terraform output -raw bedrock_api_key          # BEDROCK_API_KEY
                              terraform output -raw bedrock_region           # BEDROCK_REGION
                              terraform output -raw bedrock_model_id         # BEDROCK_MODEL_ID
```

## Bedrock key: what to know

- It never expires, so treat it like a password: only in the host's env vars,
  never in git or a `NEXT_PUBLIC_` var. It's also in plaintext in
  `terraform-state/bedrock.tfstate`, which stays on your machine.
- The IAM user can only invoke the one model, so a leak costs money, not data.
  Put an AWS Budgets alert on Bedrock spend as the real cap.
- Rotate: `terraform apply -replace=aws_iam_service_specific_credential.bedrock_chat`,
  then update the env var. Kill it fast: disable the credential in IAM.
- AWS recommends short-term keys for production; this is the trade-off for
  plug-and-play env vars.

## Media

Copy the old site's media into the new bucket once, plus the chat's face photo:

```sh
aws s3 sync s3://<old-bucket>/src/ s3://<new-bucket>/src/
aws s3 cp face.jpg s3://<new-bucket>/src/images/face.jpg
```
