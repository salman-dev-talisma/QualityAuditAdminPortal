using QA_Admin_Web_API.Business;
using QA_Admin_Web_API.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.Web.Http;
using System.Web.Http.Cors;

namespace QA_Admin_Web_API.Controllers
{
    [EnableCors(origins: "*", headers: "*", methods: "*", exposedHeaders: "Content-Disposition")]
    [RoutePrefix("api/admin/configurations")]
    //[Authorize]
    public class AzureKeyVaultController : ApiController
    {
        private readonly KeyVaultSecretBL _bl = new KeyVaultSecretBL();

        // 1. GET ALL (Paged & Abstracted)
        [HttpGet]
        [Route("")]
        public async Task<IHttpActionResult> GetAllConfigs([FromUri] AllSecretRequest request)
        {
            if (request == null) request = new AllSecretRequest();

            var result = await _bl.GetSecretsPagedAsync(request);

            if (!result.retVal)
                return BadRequest(result.error);

            // MAP: KeyVault Secret -> Client Config
            var mappedItems = result.response.Items.Select(s => MapToClientConfig(s)).ToList();

            return Ok(new
            {
                Items = mappedItems,
                result.response.TotalCount,
                result.response.PageNumber,
                result.response.PageSize,
                result.response.TotalPages
            });
        }

        // 2. GET SINGLE CONFIG
        [HttpGet]
        [Route("{dbId}")]
        public async Task<IHttpActionResult> GetSingleConfig(string dbId)
        {
            if (string.IsNullOrEmpty(dbId)) return BadRequest("DbId is required.");

            var result = await _bl.GetSecretAsync(new BaseSecretRequest { Name = dbId });

            if (!result.retVal) return BadRequest(result.error);

            return Ok(MapToClientConfig(result.response));
        }

        // 3. CREATE (Strict: Fails if exists)
        [HttpPost]
        [Route("create")]
        public async Task<IHttpActionResult> CreateConfig([FromBody] ClientConfigInput input)
        {
            if (input == null || string.IsNullOrEmpty(input.DbId))
                return BadRequest("DbId is required.");

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                // Convert List<string> -> "url1+url2"
                string joinedUrls = (input.AllowedUrls != null && input.AllowedUrls.Count > 0)
                    ? string.Join("+", input.AllowedUrls)
                    : "";

                var createReq = new CreateSecretRequest
                {
                    Name = input.DbId,
                    Value = joinedUrls,
                    Enabled = input.IsActive,
                    ActivationDate = input.ValidFrom,
                    ExpiresOn = input.ValidUntil
                };

                // The BL.CreateSecretAsync ALREADY checks if secret exists 
                // and returns: "A secret with the name '...' already exists."
                var result = await _bl.CreateSecretAsync(createReq);

                if (!result.retVal)
                    return BadRequest(result.error); // Returns the "Already Exists" error to frontend

                return Ok(new { Message = "Configuration created successfully." });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // 4. UPDATE (Strict: Fails if not found)
        [HttpPost]
        [Route("update")]
        public async Task<IHttpActionResult> UpdateConfig([FromBody] ClientConfigInput input)
        {
            if (input == null || string.IsNullOrEmpty(input.DbId))
                return BadRequest("DbId is required.");

            try
            {
                // Convert List<string> -> "url1+url2"
                string joinedUrls = (input.AllowedUrls != null && input.AllowedUrls.Count > 0)
                    ? string.Join("+", input.AllowedUrls)
                    : "";

                var updateReq = new UpdateSecretRequest
                {
                    Name = input.DbId,
                    Value = joinedUrls,
                    Enabled = input.IsActive,
                    ActivationDate = input.ValidFrom,
                    ExpiresOn = input.ValidUntil
                };

                var result = await _bl.UpdateSecretAsync(updateReq);

                if (!result.retVal)
                    return BadRequest(result.error);

                return Ok(new { Message = "Configuration updated successfully." });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // 5. DELETE
        [HttpPost]
        [Route("delete")]
        public async Task<IHttpActionResult> DeleteConfig([FromBody] BaseSecretRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.Name))
                return BadRequest("DbId is required.");

            try
            {
                var result = await _bl.DeleteSecretAsync(request);

                if (!result.retVal)
                    return BadRequest(result.error);

                return Ok(new { Message = result.response });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // --- Helper to Map SecretResponse -> ClientConfigDto ---
        private ClientConfigDto MapToClientConfig(SecretResponse s)
        {
            return new ClientConfigDto
            {
                DbId = s.Name,
                // Split logic: "+" is the separator
                AllowedUrls = !string.IsNullOrEmpty(s.Value)
                    ? s.Value.Split(new[] { '+' }, StringSplitOptions.RemoveEmptyEntries).ToList()
                    : new List<string>(),
                Description = s.ContentType,
                IsActive = s.Enabled ?? false,
                CreatedAt = s.CreatedOn,
                UpdatedAt = s.UpdatedOn,
                ValidFrom = s.ActivationDate,
                ValidUntil = s.ExpiresOn
            };
        }
    }
}