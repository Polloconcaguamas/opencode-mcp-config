const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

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
const tasksApi = google.tasks({ version: 'v1', auth: oauth2Client });

// MCP Server implementation - proper stdio without readline
process.stderr.write('Google Tasks MCP Server running on stdio\n');

// Keep stdin open
process.stdin.resume();
process.stdin.setEncoding('utf-8');

let buffer = '';

process.stdin.on('data', async (chunk) => {
  buffer += chunk;
  
  // Process complete JSON lines
  let newlineIndex;
  while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
    const line = buffer.substring(0, newlineIndex).trim();
    buffer = buffer.substring(newlineIndex + 1);
    
    if (line.length === 0) continue;
    
    try {
      const request = JSON.parse(line);
      await handleRequest(request);
    } catch (e) {
      process.stderr.write(`Error parsing: ${e.message}\n`);
    }
  }
});

process.stdin.on('end', () => {
  // Don't exit - keep alive
  process.stderr.write('stdin ended but keeping alive\n');
});

process.stdin.on('error', (err) => {
  process.stderr.write(`stdin error: ${err.message}\n`);
});

async function handleRequest(request) {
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
    sendResponse(response);
  }
  
  else if (request.method === 'notifications/initialized') {
    // No response needed for notifications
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
                  description: 'Due date in ISO format (e.g. 2026-06-28T00:00:00Z)'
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
    sendResponse(response);
  }
  
  else if (request.method === 'tools/call') {
    try {
      const { name, arguments: args } = request.params;
      let result;
      
      if (name === 'list_task_lists') {
        const res = await tasksApi.tasklists.list();
        result = res.data.items || [];
      }
      
      else if (name === 'list_tasks') {
        const taskListId = args.taskListId || '@default';
        const res = await tasksApi.tasks.list({ tasklist: taskListId });
        result = res.data.items || [];
      }
      
      else if (name === 'create_task') {
        const taskListId = args.taskListId || '@default';
        const task = {
          title: args.title,
          notes: args.notes || ''
        };
        if (args.due) {
          task.due = args.due;
        }
        const res = await tasksApi.tasks.insert({ tasklist: taskListId, requestBody: task });
        result = res.data;
      }
      
      else if (name === 'complete_task') {
        const taskListId = args.taskListId || '@default';
        const res = await tasksApi.tasks.patch({
          tasklist: taskListId,
          task: args.taskId,
          requestBody: { status: 'completed' }
        });
        result = res.data;
      }
      
      else if (name === 'delete_task') {
        const taskListId = args.taskListId || '@default';
        await tasksApi.tasks.delete({ tasklist: taskListId, task: args.taskId });
        result = { success: true, message: 'Task deleted' };
      }
      
      sendResponse({
        jsonrpc: '2.0',
        id: request.id,
        result: {
          content: [
            {
              type: 'text',
              text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
            }
          ]
        }
      });
    } catch (error) {
      sendResponse({
        jsonrpc: '2.0',
        id: request.id,
        result: {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`
            }
          ],
          isError: true
        }
      });
    }
  }
  
  else {
    sendResponse({
      jsonrpc: '2.0',
      id: request.id,
      error: {
        code: -32601,
        message: `Method not found: ${request.method}`
      }
    });
  }
}

function sendResponse(response) {
  const json = JSON.stringify(response) + '\n';
  process.stdout.write(json);
}

// Keep process alive
setInterval(() => {}, 1 << 30);
