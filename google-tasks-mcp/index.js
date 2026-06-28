const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Load OAuth credentials from file
const credentialsPath = process.env.GOOGLE_OAUTH_CREDENTIALS || path.join(process.env.HOME, 'ai/gcp-oauth.keys.json');
const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
const { client_id, client_secret } = credentials.installed || credentials.web || {};

// Load tokens from file
const tokensPath = process.env.GOOGLE_TOKENS_PATH || path.join(process.env.HOME, '.config/google-calendar-mcp/tokens.json');
const tokens = JSON.parse(fs.readFileSync(tokensPath, 'utf8'));
const tokenData = tokens.normal || tokens;

// Create OAuth2 client
const oauth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  'urn:ietf:wg:oauth:2.0:oob'
);

oauth2Client.setCredentials({
  access_token: tokenData.access_token,
  refresh_token: tokenData.refresh_token
});

// Create Tasks API client
const tasks = google.tasks({ version: 'v1', auth: oauth2Client });

// MCP Server implementation
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.error('Google Tasks MCP Server running on stdio');

rl.on('line', async (line) => {
  try {
    const request = JSON.parse(line);
    
    if (request.method === 'initialize') {
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: {
            tools: {}
          },
          serverInfo: {
            name: 'google-tasks-mcp',
            version: '1.0.0'
          }
        }
      };
      console.log(JSON.stringify(response));
    }
    
    else if (request.method === 'tools/list') {
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        result: {
          tools: [
            {
              name: 'list_task_lists',
              description: 'List all task lists',
              inputSchema: {
                type: 'object',
                properties: {},
                required: []
              }
            },
            {
              name: 'list_tasks',
              description: 'List tasks in a task list',
              inputSchema: {
                type: 'object',
                properties: {
                  taskListId: {
                    type: 'string',
                    description: 'Task list ID (default: @default)'
                  }
                },
                required: []
              }
            },
            {
              name: 'create_task',
              description: 'Create a new task',
              inputSchema: {
                type: 'object',
                properties: {
                  title: {
                    type: 'string',
                    description: 'Task title'
                  },
                  notes: {
                    type: 'string',
                    description: 'Task notes'
                  },
                  due: {
                    type: 'string',
                    description: 'Due date in ISO format'
                  },
                  taskListId: {
                    type: 'string',
                    description: 'Task list ID (default: @default)'
                  }
                },
                required: ['title']
              }
            },
            {
              name: 'complete_task',
              description: 'Mark a task as completed',
              inputSchema: {
                type: 'object',
                properties: {
                  taskId: {
                    type: 'string',
                    description: 'Task ID'
                  },
                  taskListId: {
                    type: 'string',
                    description: 'Task list ID (default: @default)'
                  }
                },
                required: ['taskId']
              }
            },
            {
              name: 'delete_task',
              description: 'Delete a task',
              inputSchema: {
                type: 'object',
                properties: {
                  taskId: {
                    type: 'string',
                    description: 'Task ID'
                  },
                  taskListId: {
                    type: 'string',
                    description: 'Task list ID (default: @default)'
                  }
                },
                required: ['taskId']
              }
            }
          ]
        }
      };
      console.log(JSON.stringify(response));
    }
    
    else if (request.method === 'tools/call') {
      const { name, arguments: args } = request.params;
      let result;
      
      if (name === 'list_task_lists') {
        const res = await tasks.tasklists.list();
        result = res.data.items || [];
      }
      
      else if (name === 'list_tasks') {
        const taskListId = args.taskListId || '@default';
        const res = await tasks.tasks.list({ tasklist: taskListId });
        result = res.data.items || [];
      }
      
      else if (name === 'create_task') {
        const taskListId = args.taskListId || '@default';
        const task = {
          title: args.title,
          notes: args.notes || '',
          due: args.due || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        };
        const res = await tasks.tasks.insert({ tasklist: taskListId, requestBody: task });
        result = res.data;
      }
      
      else if (name === 'complete_task') {
        const taskListId = args.taskListId || '@default';
        const res = await tasks.tasks.patch({
          tasklist: taskListId,
          task: args.taskId,
          requestBody: { status: 'completed' }
        });
        result = res.data;
      }
      
      else if (name === 'delete_task') {
        const taskListId = args.taskListId || '@default';
        await tasks.tasks.delete({ tasklist: taskListId, task: args.taskId });
        result = { success: true };
      }
      
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2)
            }
          ]
        }
      };
      console.log(JSON.stringify(response));
    }
    
  } catch (error) {
    const response = {
      jsonrpc: '2.0',
      id: request.id,
      error: {
        code: -32603,
        message: error.message
      }
    };
    console.log(JSON.stringify(response));
  }
});
