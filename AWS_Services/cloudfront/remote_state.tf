# The distribution's origin and the bucket policy need the S3 bucket's name,
# ARN and regional domain — a real cross-layer dependency, so they're read
# from the s3 layer's own state file (local backend) instead of a tag-based
# data lookup.
data "terraform_remote_state" "s3" {
  backend = "local"
  config = {
    path = "../../terraform-state/s3.tfstate"
  }
}
