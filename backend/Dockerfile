FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/ backend/
RUN rm -f backend/global.json
RUN dotnet restore backend/SwfCrypt.Api/SwfCrypt.Api.csproj
RUN dotnet publish backend/SwfCrypt.Api/SwfCrypt.Api.csproj -c Release -o /out --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

COPY --from=build /out .

RUN mkdir -p /data/swf && chown -R $APP_UID /data
ENV ASPNETCORE_ENVIRONMENT=Production \
    ASPNETCORE_URLS=http://+:8080 \
    ConnectionStrings__Default="Data Source=/data/swfcrypt.db" \
    Storage__SwfFolder=/data/swf

USER $APP_UID
EXPOSE 8080

ENTRYPOINT ["dotnet", "SwfCrypt.Api.dll"]
