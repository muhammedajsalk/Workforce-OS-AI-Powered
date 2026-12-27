# Deployment Guide

## Services

Deploy these components independently:
1. Next.js web app
2. Express API
3. FastAPI AI service
4. MCP server (private/internal)

Use managed MongoDB Atlas and Cloudinary or S3 for files.

## Deployment principles

- Use separate development and production environments.
- Configure secrets through the hosting platform.
- Use HTTPS.
- Restrict MongoDB network access and database user privileges.
- Keep AI and MCP endpoints private or authenticated.
- Configure health checks and timeouts.
- Apply database indexes through controlled release steps.
- Back up production data and test restoration procedures.

## Release sequence

1. Deploy API changes compatible with the current frontend.
2. Apply safe database/index changes.
3. Deploy AI/MCP changes if required.
4. Deploy the web app.
5. Run smoke tests.
6. Monitor errors and latency.
7. Roll back if critical flows fail.

## No Docker prerequisite

The MVP can be deployed using platform-native Node.js and Python build/runtime support. If a hosting provider later requires containers, add containerization as a deployment-specific improvement rather than a local development requirement.
