FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY MotionLab.csproj ./
COPY MudBlazor.Transition/MudBlazor.Transition.csproj MudBlazor.Transition/
RUN dotnet restore MotionLab.csproj
COPY . .
RUN dotnet publish MotionLab.csproj -c Release --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_HTTP_PORTS=10000
EXPOSE 10000
USER $APP_UID
ENTRYPOINT ["dotnet", "MotionLab.dll"]
