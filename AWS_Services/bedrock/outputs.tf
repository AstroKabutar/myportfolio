# Copy into the app's env on Amplify/Vercel:
#   terraform output -raw bedrock_api_key
output "bedrock_api_key" {
  value     = aws_iam_service_specific_credential.bedrock_chat.service_credential_secret
  sensitive = true
}

output "bedrock_region" {
  value = var.region
}

output "bedrock_model_id" {
  value = var.model_id
}

output "bedrock_credential_id" {
  value = aws_iam_service_specific_credential.bedrock_chat.service_specific_credential_id
}
