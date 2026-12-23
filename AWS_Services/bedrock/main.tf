terraform {
  required_version = ">= 1.6"

  backend "local" {
    path = "../../terraform-state/bedrock.tfstate"
  }

  required_providers {
    aws = {
      source = "hashicorp/aws"
      # 6.x: aws_iam_service_specific_credential can issue Bedrock API keys
      # (service_credential_secret); 5.x can't.
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Project = "MyPortfolio"
    }
  }
}

# ------------------------------------------------------------------------------
# Bedrock API key for the site's "Ask me anything" chat. The key belongs to a
# dedicated IAM user that can only call the one model below, so a leaked key
# can't do anything else in the account. It never expires (no
# credential_age_days); rotate it by tainting the credential and re-applying.
# ------------------------------------------------------------------------------
resource "aws_iam_user" "bedrock_chat" {
  name = "${var.project_name}-bedrock-chat"

  tags = {
    Purpose = "Portfolio chat (Bedrock API key)"
  }
}

resource "aws_iam_user_policy" "bedrock_chat" {
  name = "${var.project_name}-bedrock-invoke"
  user = aws_iam_user.bedrock_chat.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        # Bedrock API keys authenticate as a bearer token; this action is what
        # allows that.
        Sid      = "UseBedrockApiKey"
        Effect   = "Allow"
        Action   = ["bedrock:CallWithBearerToken"]
        Resource = "*"
      },
      {
        # Converse needs InvokeModel on the model; nothing else.
        Sid      = "InvokeChatModelOnly"
        Effect   = "Allow"
        Action   = ["bedrock:InvokeModel", "bedrock:InvokeModelWithResponseStream"]
        Resource = "arn:aws:bedrock:${var.region}::foundation-model/${var.model_id}"
      }
    ]
  })
}

resource "aws_iam_service_specific_credential" "bedrock_chat" {
  service_name = "bedrock.amazonaws.com"
  user_name    = aws_iam_user.bedrock_chat.name
  # credential_age_days left unset on purpose: the key never expires.
}
