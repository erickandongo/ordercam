const swaggerUi = require('swagger-ui-express');

const spec = {
  openapi: '3.0.0',
  info: {
    title: 'OrderCam API',
    version: '1.0.0',
    description:
      'REST API for the OrderCam food ordering platform — Cameroon. ' +
      'All protected endpoints require a Firebase ID token as a Bearer token.',
    contact: { name: 'OrderCam Dev' },
  },
  servers: [
    { url: 'http://localhost:3000/api', description: 'Local development' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'Firebase JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'NOT_IMPLEMENTED' },
              message: { type: 'string' },
            },
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          firebaseUid: { type: 'string' },
          firstName: { type: 'string', example: 'Ericka' },
          lastName: { type: 'string', example: 'Danielle' },
          email: { type: 'string', format: 'email' },
          phoneNumber: { type: 'string', example: '+237612345678' },
          role: { type: 'string', enum: ['customer', 'business_owner', 'admin'] },
          profilePicture: { type: 'string' },
          preferredLang: { type: 'string', enum: ['fr', 'en'] },
          isBlocked: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Business: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          owner: { type: 'string', description: 'User _id' },
          name: { type: 'string', example: 'Mama Africa Kitchen' },
          description: { type: 'string' },
          category: { type: 'string', example: 'African' },
          address: { type: 'string' },
          city: { type: 'string', example: 'Douala' },
          phone: { type: 'string' },
          logo: { type: 'string' },
          coverImage: { type: 'string' },
          isApproved: { type: 'boolean' },
          isOpen: { type: 'boolean' },
          averageRating: { type: 'number' },
          totalReviews: { type: 'number' },
        },
      },
      Meal: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          business: { type: 'string' },
          name: { type: 'string', example: 'Ndolé' },
          description: { type: 'string' },
          price: { type: 'number', example: 1500 },
          currency: { type: 'string', example: 'XAF' },
          category: { type: 'string' },
          image: { type: 'string' },
          isAvailable: { type: 'boolean' },
        },
      },
      Order: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          customer: { type: 'string' },
          business: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                meal: { type: 'string' },
                quantity: { type: 'number' },
                unitPrice: { type: 'number' },
              },
            },
          },
          totalAmount: { type: 'number' },
          status: {
            type: 'string',
            enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'],
          },
          deliveryAddress: { type: 'string' },
          note: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Review: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          customer: { type: 'string' },
          business: { type: 'string' },
          rating: { type: 'number', minimum: 1, maximum: 5 },
          comment: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    // ── Auth ──────────────────────────────────────────────────────────────────
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register or sync a Firebase user in the database',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['firstName', 'lastName'],
                properties: {
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  phoneNumber: { type: 'string' },
                  preferredLang: { type: 'string', enum: ['fr', 'en'] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'User created' },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current authenticated user profile',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'User profile', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          401: { description: 'Unauthorized' },
        },
      },
      put: {
        tags: ['Auth'],
        summary: 'Update current user profile',
        security: [{ BearerAuth: [] }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  phoneNumber: { type: 'string' },
                  preferredLang: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Updated user' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke Firebase refresh tokens (server-side logout)',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Logged out' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    // ── Businesses ────────────────────────────────────────────────────────────
    '/businesses': {
      get: {
        tags: ['Businesses'],
        summary: 'List all approved businesses',
        parameters: [
          { in: 'query', name: 'city', schema: { type: 'string' } },
          { in: 'query', name: 'category', schema: { type: 'string' } },
          { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
          { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
        ],
        responses: {
          200: {
            description: 'List of businesses',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Business' } } } },
          },
        },
      },
      post: {
        tags: ['Businesses'],
        summary: 'Register a new business',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'city'],
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  category: { type: 'string' },
                  address: { type: 'string' },
                  city: { type: 'string' },
                  phone: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Business created' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/businesses/{id}': {
      get: {
        tags: ['Businesses'],
        summary: 'Get a business by ID',
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Business details', content: { 'application/json': { schema: { $ref: '#/components/schemas/Business' } } } },
          404: { description: 'Not found' },
        },
      },
      put: {
        tags: ['Businesses'],
        summary: 'Update a business (owner only)',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Business' } } },
        },
        responses: {
          200: { description: 'Updated business' },
          403: { description: 'Forbidden' },
        },
      },
    },
    '/businesses/{id}/status': {
      put: {
        tags: ['Businesses'],
        summary: 'Toggle business open/closed status',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { isOpen: { type: 'boolean' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Status updated' },
        },
      },
    },
    // ── Meals ─────────────────────────────────────────────────────────────────
    '/meals': {
      get: {
        tags: ['Meals'],
        summary: 'List meals for a business',
        parameters: [
          { in: 'query', name: 'businessId', required: true, schema: { type: 'string' } },
          { in: 'query', name: 'category', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'List of meals', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Meal' } } } } },
        },
      },
      post: {
        tags: ['Meals'],
        summary: 'Create a new meal',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['business', 'name', 'price'],
                properties: {
                  business: { type: 'string' },
                  name: { type: 'string' },
                  description: { type: 'string' },
                  price: { type: 'number' },
                  category: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Meal created' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/meals/{id}': {
      put: {
        tags: ['Meals'],
        summary: 'Update a meal',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Meal' } } },
        },
        responses: {
          200: { description: 'Updated meal' },
        },
      },
      delete: {
        tags: ['Meals'],
        summary: 'Delete a meal',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Meal deleted' },
        },
      },
    },
    // ── Orders ────────────────────────────────────────────────────────────────
    '/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Place a new order',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['business', 'items'],
                properties: {
                  business: { type: 'string' },
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        meal: { type: 'string' },
                        quantity: { type: 'integer', minimum: 1 },
                      },
                    },
                  },
                  deliveryAddress: { type: 'string' },
                  note: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Order created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Order' } } } },
        },
      },
    },
    '/orders/my': {
      get: {
        tags: ['Orders'],
        summary: 'Get orders for the current customer',
        security: [{ BearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'status', schema: { type: 'string' } },
          { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
        ],
        responses: {
          200: { description: 'Customer orders' },
        },
      },
    },
    '/orders/business': {
      get: {
        tags: ['Orders'],
        summary: 'Get orders for the owner\'s business',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Business orders' },
        },
      },
    },
    '/orders/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'Get order by ID',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Order details', content: { 'application/json': { schema: { $ref: '#/components/schemas/Order' } } } },
          404: { description: 'Not found' },
        },
      },
    },
    '/orders/{id}/cancel': {
      put: {
        tags: ['Orders'],
        summary: 'Cancel an order',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Order cancelled' },
        },
      },
    },
    '/orders/{id}/status': {
      put: {
        tags: ['Orders'],
        summary: 'Update order status (business owner)',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: {
                    type: 'string',
                    enum: ['confirmed', 'preparing', 'ready', 'delivered'],
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Status updated' },
        },
      },
    },
    // ── Payments ──────────────────────────────────────────────────────────────
    '/payments': {
      post: {
        tags: ['Payments'],
        summary: 'Initiate a payment via Notchpay',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['orderId', 'phone', 'channel'],
                properties: {
                  orderId: { type: 'string' },
                  phone: { type: 'string', example: '+237612345678' },
                  channel: { type: 'string', enum: ['cm.mtn', 'cm.orange'] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Payment initiated' },
        },
      },
    },
    '/payments/webhook': {
      post: {
        tags: ['Payments'],
        summary: 'Notchpay webhook — receives payment status updates',
        responses: {
          200: { description: 'Webhook received' },
        },
      },
    },
    '/payments/{id}': {
      get: {
        tags: ['Payments'],
        summary: 'Get payment details',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Payment details' },
        },
      },
    },
    '/payments/{id}/confirm': {
      put: {
        tags: ['Payments'],
        summary: 'Manually confirm a payment (admin)',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Payment confirmed' },
        },
      },
    },
    // ── Reviews ───────────────────────────────────────────────────────────────
    '/reviews': {
      post: {
        tags: ['Reviews'],
        summary: 'Submit a review for a business',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['business', 'rating'],
                properties: {
                  business: { type: 'string' },
                  rating: { type: 'integer', minimum: 1, maximum: 5 },
                  comment: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Review created' },
        },
      },
    },
    '/reviews/business/{businessId}': {
      get: {
        tags: ['Reviews'],
        summary: 'Get all reviews for a business',
        parameters: [{ in: 'path', name: 'businessId', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Reviews list', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Review' } } } } },
        },
      },
    },
    '/reviews/{id}': {
      delete: {
        tags: ['Reviews'],
        summary: 'Delete a review (owner or admin)',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Review deleted' },
        },
      },
    },
    // ── Admin ─────────────────────────────────────────────────────────────────
    '/admin/users': {
      get: {
        tags: ['Admin'],
        summary: 'List all users',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Users list' },
          403: { description: 'Admin only' },
        },
      },
    },
    '/admin/users/{id}/block': {
      put: {
        tags: ['Admin'],
        summary: 'Block or unblock a user',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'User block status updated' },
        },
      },
    },
    '/admin/businesses': {
      get: {
        tags: ['Admin'],
        summary: 'List all businesses (including unapproved)',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'All businesses' },
        },
      },
    },
    '/admin/businesses/{id}/approve': {
      put: {
        tags: ['Admin'],
        summary: 'Approve or reject a business',
        security: [{ BearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { isApproved: { type: 'boolean' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Business approval updated' },
        },
      },
    },
    '/admin/orders': {
      get: {
        tags: ['Admin'],
        summary: 'List all orders',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'All orders' },
        },
      },
    },
    '/admin/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Get platform statistics',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Platform stats' },
        },
      },
    },
  },
};

function setupSwagger(app) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec, {
    customSiteTitle: 'OrderCam API Docs',
  }));
  app.get('/api-docs.json', (_req, res) => res.json(spec));
}

module.exports = setupSwagger;
