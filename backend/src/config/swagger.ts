import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Evently API Specifications',
      version: '1.0.0',
      description: 'Relational scalable backend API specifications supporting users, events, categories, and ticketing.',
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        BearerAuth: [],
      },
    ],
  },
  // Search for JSDoc comments in all modules, app.ts, and server.ts
  apis: ['./src/modules/**/*.ts', './src/app.ts', './src/server.ts', './src/modules/**/*.js', './src/app.js', './dist/modules/**/*.js', './dist/app.js'],
};

export const swaggerSpec = swaggerJSDoc(options);
