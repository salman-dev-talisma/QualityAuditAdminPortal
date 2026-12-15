using Azure;
using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using QA_Admin_Web_API.Models;
using QA_Admin_Web_API.Services;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Threading.Tasks;

namespace QA_Admin_Web_API.Business
{
    public class KeyVaultSecretBL
    {
        private readonly SecretClient _secretClient;

        private const string CACHE_KEY_ALL_PROPS = "ALL_SECRET_PROPS";
        private const string CACHE_PREFIX_VAL = "SECRET_VAL_";

        public KeyVaultSecretBL()
        {
            string keyVaultUrl = ConfigurationManager.AppSettings["AzureKeyVaultUrl"];
            if (string.IsNullOrEmpty(keyVaultUrl))
                throw new InvalidOperationException("AzureKeyVaultUrl is missing in Web.config");

            _secretClient = new SecretClient(new Uri(keyVaultUrl), new DefaultAzureCredential());
        }

        public async Task<(bool retVal, string error, SecretResponse response)> GetSecretAsync(BaseSecretRequest request)
        {
            try
            {
                string cacheKey = CACHE_PREFIX_VAL + request.Name;

                // Check Cache -> If missing, fetch from Azure -> Store for 24h
                KeyVaultSecret secret = await CacheService.GetOrSetAsync(cacheKey, async () =>
                {
                    return await _secretClient.GetSecretAsync(request.Name);
                });

                return (true, null, MapToResponse(secret.Properties, secret.Value));
            }
            catch (Exception ex)
            {
                return (false, ex.Message, null);
            }
        }

        public async Task<(bool retVal, string error, PagedResult<SecretResponse> response)> GetSecretsPagedAsync(AllSecretRequest request)
        {
            try
            {
                List<SecretProperties> allSecretProps = await CacheService.GetOrSetAsync(CACHE_KEY_ALL_PROPS, async () =>
                {
                    var list = new List<SecretProperties>();
                    var enumerator = _secretClient.GetPropertiesOfSecretsAsync().GetAsyncEnumerator();
                    try
                    {
                        while (await enumerator.MoveNextAsync())
                        {
                            list.Add(enumerator.Current);
                        }
                    }
                    finally
                    {
                        await enumerator.DisposeAsync();
                    }
                    return list;
                });

                if (!string.IsNullOrEmpty(request.SearchTerm))
                {
                    string term = request.SearchTerm.ToLower();
                    allSecretProps = allSecretProps.FindAll(s => s.Name.ToLower().Contains(term));
                }

                string field = request.SortField?.ToLower() ?? "createdon";
                string order = request.SortOrder?.ToLower() ?? "desc";

                switch (field)
                {
                    case "name":
                        allSecretProps = order == "asc"
                            ? allSecretProps.OrderBy(s => s.Name).ToList()
                            : allSecretProps.OrderByDescending(s => s.Name).ToList();
                        break;
                    case "updatedon":
                        allSecretProps = order == "asc"
                            ? allSecretProps.OrderBy(s => s.UpdatedOn).ToList()
                            : allSecretProps.OrderByDescending(s => s.UpdatedOn).ToList();
                        break;
                    case "enabled":
                        allSecretProps = order == "asc"
                            ? allSecretProps.OrderBy(s => s.Enabled).ToList()
                            : allSecretProps.OrderByDescending(s => s.Enabled).ToList();
                        break;
                    case "createdon":
                    default:
                        allSecretProps = order == "asc"
                            ? allSecretProps.OrderBy(s => s.CreatedOn).ToList()
                            : allSecretProps.OrderByDescending(s => s.CreatedOn).ToList();
                        break;
                }

                int totalCount = allSecretProps.Count;
                int totalPages = (int)Math.Ceiling((double)totalCount / request.PageSize);

                if (request.PageNumber < 1) request.PageNumber = 1;

                var pagedProps = allSecretProps
                                    .Skip((request.PageNumber - 1) * request.PageSize)
                                    .Take(request.PageSize)
                                    .ToList();

                var resultItems = new List<SecretResponse>();

                foreach (var prop in pagedProps)
                {
                    if (prop.Enabled == true)
                    {
                        try
                        {
                            // OPTIMIZATION: Call internal method to use the Value Cache!
                            // This ensures even the detailed values are served from RAM.
                            var cachedSecret = await GetSecretAsync(new BaseSecretRequest { Name = prop.Name });

                            if (cachedSecret.retVal)
                                resultItems.Add(cachedSecret.response);
                            else
                                resultItems.Add(MapToResponse(prop, null));
                        }
                        catch (RequestFailedException ex) when (ex.Status == 403)
                        {
                            resultItems.Add(MapToResponse(prop, null));
                        }
                    }
                    else
                    {
                        resultItems.Add(MapToResponse(prop, null));
                    }
                }

                var pagedResult = new PagedResult<SecretResponse>
                {
                    Items = resultItems,
                    TotalCount = totalCount,
                    PageNumber = request.PageNumber,
                    PageSize = request.PageSize,
                    TotalPages = totalPages
                };

                return (true, null, pagedResult);
            }
            catch (Exception ex)
            {
                return (false, ex.Message, null);
            }
        }
        public async Task<(bool retVal, string error, string response)> DeleteSecretAsync(BaseSecretRequest request)
        {
            try
            {
                DeleteSecretOperation operation = await _secretClient.StartDeleteSecretAsync(request.Name);

                // await operation.WaitForCompletionAsync();

                // FORCE REFRESH: Clear cache so UI updates immediately
                CacheService.Remove(CACHE_KEY_ALL_PROPS);
                CacheService.Remove(CACHE_PREFIX_VAL + request.Name);

                return (true, null, $"Secret '{request.Name}' deleted successfully.");
            }
            catch (RequestFailedException ex) when (ex.Status == 404)
            {
                return (false, $"Secret '{request.Name}' not found or already deleted.", null);
            }
            catch (Exception ex)
            {
                return (false, ex.Message, null);
            }
        }

        public async Task<(bool retVal, string error, SecretResponse response)> CreateSecretAsync(CreateSecretRequest request)
        {
            try
            {
                // --- STEP 1: Check if Secret Already Exists ---
                try
                {
                    // We try to get properties. If this succeeds, the secret exists.
                    var existingSecret = await _secretClient.GetSecretAsync(request.Name);

                    // If we reach this line, it means no exception was thrown, so the secret exists.
                    return (false, $"A secret with the name '{request.Name}' already exists. Please use Update to modify it.", null);
                }
                catch (RequestFailedException ex) when (ex.Status == 404)
                {
                    // 404 means "Not Found", which is exactly what we want for a Create operation.
                    // We swallow this exception and proceed to create.
                }

                // --- STEP 2: Proceed with Creation ---
                var secret = new KeyVaultSecret(request.Name, request.Value);

                if (request.Enabled.HasValue) secret.Properties.Enabled = request.Enabled.Value;
                if (request.ExpiresOn.HasValue) secret.Properties.ExpiresOn = request.ExpiresOn.Value;
                if (request.ActivationDate.HasValue) secret.Properties.NotBefore = request.ActivationDate.Value;
                if (!string.IsNullOrEmpty(request.ContentType)) secret.Properties.ContentType = request.ContentType;

                if (request.Tags != null)
                {
                    foreach (var tag in request.Tags)
                    {
                        secret.Properties.Tags[tag.Key] = tag.Value;
                    }
                }

                KeyVaultSecret createdSecret = await _secretClient.SetSecretAsync(secret);

                // FORCE REFRESH
                CacheService.Remove(CACHE_KEY_ALL_PROPS);
                CacheService.Remove(CACHE_PREFIX_VAL + request.Name);

                // Use our unified mapping method
                return (true, null, MapToResponse(createdSecret.Properties, createdSecret.Value));
            }
            catch (RequestFailedException ex) when (ex.Status == 409)
            {
                // Status 409 means Conflict
                return (false, $"The secret '{request.Name}' is currently in a Deleted (Soft-Delete) state. Please restore it or purge it from the Azure Portal before creating it again.", null);
            }
            catch (Exception ex)
            {
                return (false, ex.Message, null);
            }
        }
        public async Task<(bool retVal, string error, SecretResponse response)> UpdateSecretAsync(UpdateSecretRequest request)
        {
            try
            {

                SecretProperties currentProps = null;
                try
                {
                    var versions = _secretClient.GetPropertiesOfSecretVersionsAsync(request.Name).GetAsyncEnumerator();
                    try
                    {
                        if (await versions.MoveNextAsync())
                        {
                            currentProps = versions.Current;
                        }
                    }
                    finally
                    {
                        await versions.DisposeAsync();
                    }

                    if (currentProps == null)
                    {
                        return (false, $"Secret '{request.Name}' not found.", null);
                    }
                }
                catch (RequestFailedException ex) when (ex.Status == 404)
                {
                    return (false, $"Secret '{request.Name}' not found.", null);
                }
                // STEP 2: Determine if this is a Value Update (New Version) or Property Update
                if (!string.IsNullOrEmpty(request.Value))
                {
                    // SCENARIO A: Creating a New Version (Value Changed)
                    // We must create a new object, but we want to inherit the OLD settings 
                    // (like Tags/ContentType) unless the request explicitly overrides them.

                    var newSecretVersion = new KeyVaultSecret(request.Name, request.Value);

                    // 1. Copy existing properties to the new version
                    newSecretVersion.Properties.Enabled = currentProps.Enabled;
                    newSecretVersion.Properties.ContentType = currentProps.ContentType;
                    newSecretVersion.Properties.NotBefore = currentProps.NotBefore;
                    newSecretVersion.Properties.ExpiresOn = currentProps.ExpiresOn;
                    foreach (var tag in currentProps.Tags)
                    {
                        newSecretVersion.Properties.Tags[tag.Key] = tag.Value;
                    }

                    // 2. Overwrite with specific changes from the Request
                    ApplyProperties(newSecretVersion.Properties, request);

                    // 3. Save (creates new version)
                    KeyVaultSecret savedSecret = await _secretClient.SetSecretAsync(newSecretVersion);

                    // FORCE REFRESH
                    CacheService.Remove(CACHE_KEY_ALL_PROPS);
                    CacheService.Remove(CACHE_PREFIX_VAL + request.Name);

                    return (true, null, MapToResponse(savedSecret.Properties, savedSecret.Value));
                }
                else
                {
                    // SCENARIO B: Updating Properties Only (Same Version)
                    // We just modify the 'currentProps' object we fetched in Step 1.

                    ApplyProperties(currentProps, request);

                    SecretProperties updatedProps = await _secretClient.UpdateSecretPropertiesAsync(currentProps);

                    // If the secret is now ENABLED, we try to fetch the value to return a complete response.
                    // If it is still DISABLED, we return null for the value.
                    string secretValue = null;
                    if (updatedProps.Enabled == true)
                    {
                        try
                        {
                            KeyVaultSecret fullSecret = await _secretClient.GetSecretAsync(request.Name);
                            secretValue = fullSecret.Value;
                        }
                        catch (RequestFailedException) { /* Ignore if still forbidden */ }
                    }

                    // FORCE REFRESH
                    CacheService.Remove(CACHE_KEY_ALL_PROPS);
                    CacheService.Remove(CACHE_PREFIX_VAL + request.Name);

                    return (true, null, MapToResponse(updatedProps, secretValue));
                }
            }
            catch (Exception ex)
            {
                return (false, ex.Message, null);
            }
        }

        // --- Helper: Applies properties from Request to Azure Properties Object ---
        private void ApplyProperties(SecretProperties props, UpdateSecretRequest request)
        {
            if (request.Enabled.HasValue) props.Enabled = request.Enabled.Value;
            if (request.ExpiresOn.HasValue) props.ExpiresOn = request.ExpiresOn.Value;
            if (request.ActivationDate.HasValue) props.NotBefore = request.ActivationDate.Value;

            // Only update ContentType if user sent a non-null string
            // If user sends empty string "", it effectively clears it.
            if (request.ContentType != null)
            {
                props.ContentType = request.ContentType;
            }

            if (request.Tags != null)
            {
                // Merge logic: Update existing keys, add new ones.
                // To delete a tag, logic would need to be more complex (e.g. passing null value),
                // but for now we simply update/add.
                foreach (var tag in request.Tags)
                {
                    props.Tags[tag.Key] = tag.Value;
                }
            }
        }

        // --- Helper: Map to Response (Updated with your new fields) ---
        private SecretResponse MapToResponse(SecretProperties props, string value = null)
        {
            return new SecretResponse
            {
                Name = props.Name,
                Value = value,
                Id = props.Id.ToString(),
                ContentType = props.ContentType,
                Enabled = props.Enabled,
                CreatedOn = props.CreatedOn,
                UpdatedOn = props.UpdatedOn,
                ActivationDate = props.NotBefore,
                ExpiresOn = props.ExpiresOn,
                Tags = new Dictionary<string, string>(props.Tags),

                // New Fields
                Version = props.Version,
                Managed = props.Managed,
                RecoveryLevel = props.RecoveryLevel.ToString()
            };
        }
    }
}