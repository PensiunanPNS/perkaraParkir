const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Smart Parking System API",
    version: "1.1.0",
    description:
      "Unified API documentation for the Smart Parking System. All requests are routed through the API Gateway.",
  },
  servers: [{ url: "http://localhost:3000", description: "API Gateway (Local)" }],
  tags: [
    { name: "Spots", description: "Parking spot management (Spot Service - Provider)" },
    { name: "Tickets", description: "Vehicle entry/exit ticket management (Ticketing Service - Consumer)" },
  ],
  paths: {
    "/api/spots": {
      get: {
        tags: ["Spots"],
        summary: "Get all parking spots",
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["AVAILABLE", "OCCUPIED"] },
            description: "Filter by status",
          },
        ],
        responses: {
          200: {
            description: "List of spots",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Spot" } } } },
          },
        },
      },
      post: {
        tags: ["Spots"],
        summary: "Create a new parking spot",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SpotInput" } } },
        },
        responses: {
          201: { description: "Spot created", content: { "application/json": { schema: { $ref: "#/components/schemas/Spot" } } } },
          400: { description: "Validation error" },
          409: { description: "Spot already exists" },
        },
      },
    },
    "/api/spots/{spotId}": {
      get: {
        tags: ["Spots"],
        summary: "Get a spot by spotId",
        parameters: [{ name: "spotId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Spot details", content: { "application/json": { schema: { $ref: "#/components/schemas/Spot" } } } },
          404: { description: "Spot not found" },
        },
      },
      put: {
        tags: ["Spots"],
        summary: "Update a spot (status and/or rename spotId)",
        parameters: [{ name: "spotId", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SpotUpdate" } } },
        },
        responses: {
          200: { description: "Spot updated", content: { "application/json": { schema: { $ref: "#/components/schemas/Spot" } } } },
          400: { description: "Validation error" },
          404: { description: "Spot not found" },
          409: { description: "SpotId already in use" },
        },
      },
      delete: {
        tags: ["Spots"],
        summary: "Delete a parking spot",
        parameters: [{ name: "spotId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Spot deleted" },
          404: { description: "Spot not found" },
        },
      },
    },
    "/api/tickets": {
      get: {
        tags: ["Tickets"],
        summary: "Get all tickets",
        responses: {
          200: {
            description: "List of tickets",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Ticket" } } } },
          },
        },
      },
    },
    "/api/tickets/entry": {
      post: {
        tags: ["Tickets"],
        summary: "Process vehicle entry",
        description: "Finds an available spot, marks it OCCUPIED, and creates a ticket.",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/TicketInput" } } },
        },
        responses: {
          201: { description: "Ticket created", content: { "application/json": { schema: { $ref: "#/components/schemas/TicketResponse" } } } },
          400: { description: "Parking full or validation error" },
        },
      },
    },
    "/api/tickets/{ticketId}": {
      get: {
        tags: ["Tickets"],
        summary: "Get a ticket by ID",
        parameters: [{ name: "ticketId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Ticket details", content: { "application/json": { schema: { $ref: "#/components/schemas/Ticket" } } } },
          404: { description: "Ticket not found" },
        },
      },
    },
    "/api/tickets/{ticketId}/exit": {
      put: {
        tags: ["Tickets"],
        summary: "Process vehicle exit",
        description: "Marks the ticket as EXITED and sets the assigned spot back to AVAILABLE.",
        parameters: [{ name: "ticketId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Exit processed", content: { "application/json": { schema: { $ref: "#/components/schemas/TicketResponse" } } } },
          400: { description: "Vehicle already exited" },
          404: { description: "Ticket not found" },
        },
      },
    },
  },
  components: {
    schemas: {
      Spot: {
        type: "object",
        properties: {
          _id: { type: "string" },
          spotId: { type: "string", example: "A1" },
          status: { type: "string", enum: ["AVAILABLE", "OCCUPIED"], example: "AVAILABLE" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      SpotInput: {
        type: "object",
        required: ["spotId"],
        properties: {
          spotId: { type: "string", example: "C1" },
          status: { type: "string", enum: ["AVAILABLE", "OCCUPIED"], example: "AVAILABLE" },
        },
      },
      SpotUpdate: {
        type: "object",
        properties: {
          spotId: { type: "string", example: "C2", description: "New spotId (rename)" },
          status: { type: "string", enum: ["AVAILABLE", "OCCUPIED"], example: "OCCUPIED" },
        },
      },
      Ticket: {
        type: "object",
        properties: {
          _id: { type: "string" },
          ticketId: { type: "string", example: "TKT-LPQ2A3-XY7Z" },
          licensePlate: { type: "string", example: "B 1234 XYZ" },
          spotId: { type: "string", example: "A1" },
          status: { type: "string", enum: ["ACTIVE", "EXITED"], example: "ACTIVE" },
          entryTime: { type: "string", format: "date-time" },
          exitTime: { type: "string", format: "date-time", nullable: true },
        },
      },
      TicketInput: {
        type: "object",
        required: ["licensePlate"],
        properties: { licensePlate: { type: "string", example: "B 1234 XYZ" } },
      },
      TicketResponse: {
        type: "object",
        properties: {
          message: { type: "string" },
          ticket: { $ref: "#/components/schemas/Ticket" },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
