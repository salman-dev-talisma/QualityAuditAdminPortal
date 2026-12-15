using Microsoft.Owin;
using Microsoft.Owin.Security;
using Microsoft.Owin.Security.Cookies;
using Microsoft.Owin.Security.OpenIdConnect;
using Owin;
using System.Configuration;
using System.Threading.Tasks;

// CRITICAL: This attribute tells IIS to run this class on startup
[assembly: OwinStartup(typeof(QA_Admin_Web_API.Startup))]

namespace QA_Admin_Web_API
{
    public class Startup
    {
        // Fetch values from Web.config
        private static readonly string clientId = ConfigurationManager.AppSettings["ida:ClientId"];
        private static readonly string tenantId = ConfigurationManager.AppSettings["ida:TenantId"];
        private static readonly string aadInstance = ConfigurationManager.AppSettings["ida:AADInstance"];
        private static readonly string postLogoutRedirectUri = ConfigurationManager.AppSettings["ida:PostLogoutRedirectUri"];
        private static readonly string redirectUri = ConfigurationManager.AppSettings["ida:RedirectUri"];

        // Construct the Authority URL
        string authority = string.Format(aadInstance, tenantId);

        public void Configuration(IAppBuilder app)
        {
            // 1. Set Default Auth to Cookies
            app.SetDefaultSignInAsAuthenticationType(CookieAuthenticationDefaults.AuthenticationType);

            // 2. Enable Cookie Auth (Stores the user session after login)
            app.UseCookieAuthentication(new CookieAuthenticationOptions());

            // 3. Enable OpenID Connect (Redirects to Microsoft for login)
            app.UseOpenIdConnectAuthentication(
                new OpenIdConnectAuthenticationOptions
                {
                    ClientId = clientId,
                    Authority = authority,
                    PostLogoutRedirectUri = postLogoutRedirectUri,

                    // Matches the URI you registered in Azure Portal
                    RedirectUri = redirectUri,
                    // Request an ID Token (Standard for this flow)
                    ResponseType = "id_token",
                    Scope = "openid profile",

                    Notifications = new OpenIdConnectAuthenticationNotifications
                    {
                        AuthenticationFailed = context =>
                        {
                            context.HandleResponse();
                            context.Response.Redirect("/Home/Error?message=" + context.Exception.Message);
                            return Task.FromResult(0);
                        }
                    }
                }); 
        }
    }
}