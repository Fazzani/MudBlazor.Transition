FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/Synker.MudMotion.Playground/Synker.MudMotion.Playground.csproj src/Synker.MudMotion.Playground/
COPY src/Synker.MudMotion/Synker.MudMotion.csproj src/Synker.MudMotion/
COPY src/Synker.MudMotion.Generative/Synker.MudMotion.Generative.csproj src/Synker.MudMotion.Generative/
RUN dotnet restore src/Synker.MudMotion.Playground/Synker.MudMotion.Playground.csproj
COPY . .
RUN dotnet publish src/Synker.MudMotion.Playground/Synker.MudMotion.Playground.csproj -c Release --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
RUN chmod -R a+rX /app/wwwroot
ENV ASPNETCORE_HTTP_PORTS=10000
EXPOSE 10000
USER $APP_UID
ENTRYPOINT ["dotnet", "Synker.MudMotion.Playground.dll"]
