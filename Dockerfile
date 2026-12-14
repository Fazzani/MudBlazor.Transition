FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Synker.MudMotion.Playground.csproj ./
COPY Synker.MudMotion/Synker.MudMotion.csproj Synker.MudMotion/
RUN dotnet restore Synker.MudMotion.Playground.csproj
COPY . .
RUN dotnet publish Synker.MudMotion.Playground.csproj -c Release --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_HTTP_PORTS=10000
EXPOSE 10000
USER $APP_UID
ENTRYPOINT ["dotnet", "Synker.MudMotion.Playground.dll"]
