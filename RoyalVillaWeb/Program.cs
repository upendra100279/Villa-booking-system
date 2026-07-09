using RoyalVillaWeb.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();

// BFF proxy client: forwards authenticated calls to RoyalVilla_API,
// attaching the JWT that's held in the httpOnly cookie server-side.
builder.Services.AddHttpClient<ApiProxyClient>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseRouting();

app.UseAuthorization();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

// In production, RoyalVillaWeb also hosts the built React SPA
// (copied into wwwroot/ — see royalvilla-frontend/README for the build step).
// Any route that isn't an MVC/BFF endpoint falls back to index.html so
// React Router can handle client-side routing.
app.MapFallbackToFile("index.html");

app.Run();
