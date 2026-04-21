const saml2 = require('saml2-js');
const fs = require('fs');
require("dotenv").config();

exports.serviceProvider = new saml2.ServiceProvider({
    entity_id: process.env.ENTiTY_ID,
    assert_endpoint: process.env.CALLBACK_URL,
    allow_unencrypted_assertion: true,
});

exports.identityProvider = new saml2.IdentityProvider({
    sso_login_url: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/saml2`,
    certificates: [fs.readFileSync(process.env.CERTIFICATE_SAML).toString()],
});