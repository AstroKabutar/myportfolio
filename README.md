# myportfolio infra (job/cheap-infra)

Terraform for the portfolio: a private S3 bucket and the existing CloudFront
distribution in front of it (OAC). Same layout as kabutar-stream's
`job/cheap-infra`: one folder per layer, local state in `terraform-state/`,
and `terraform_remote_state` between layers. The app is on the
`nextjs-remake` branch.

```
AWS_Services/s3          bucket, public access block, versioning
AWS_Services/cloudfront  imported distribution, OAC, index rewrite function,
                         404 page, bucket policy, optional Route 53 aliases
                         (reads the bucket from s3's state)
terraform-state/         local state files (gitignored: this repo is public)
infra.sh                 menu: pick action, then layer
```

## Before apply

1. `AWS_Services/cloudfront/vars.tf`: replace the `CDN` placeholder in
   `cloudfront_distribution_id` with the distribution's ID.
2. Same file: set `aliases`, `acm_certificate_arn`, `web_acl_id` and
   `route53_hosted_zone_id` to match the distribution, or leave them null/empty
   for a plain `*.cloudfront.net` distribution. Run plan first: anything the
   existing distribution has that these don't is removed on apply.
3. `AWS_Services/s3/vars.tf`: check `bucket_name` is free.

## Order

```sh
./infra.sh   # apply -> AWS_Services/s3
./infra.sh   # apply -> AWS_Services/cloudfront
```

Then copy the media into the new bucket once and deploy the site from the app branch:

```sh
aws s3 sync s3://<old-bucket>/src/ s3://<new-bucket>/src/
BUCKET_NAME=<new-bucket> DISTRIBUTION_ID=<id> npm run deploy
```
