export const emailConfig = {
  clientId: process.env.SWIWO_EMAIL_CLIENT_ID!,
  clientSecret: process.env.SWIWO_EMAIL_CLIENT_SECRET!,
  tenantId: process.env.SWIWO_EMAIL_TENANT_ID!,
  senderUpn: process.env.SWIWO_EMAIL_SENDER_UPN ?? 'noreply@swissatwork.ch',
  graphEndpoint: 'https://graph.microsoft.com/v1.0',
};
