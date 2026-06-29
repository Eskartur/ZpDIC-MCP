import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMcpExpressApp } from '@modelcontextprotocol/express';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { z } from "zod";
import { getWordByWordNumber, searchWords, createNewWord, overwriteWord, deleteWord, convertWordDataInput, convertWordDataOutput, convertQueryParameters, convertExamplesOutput } from "./zpdic.js";
import { webFormatDataInputSchema, webFormatDataOutputSchema, exampleSentenceSchema, queryParametersSchema } from "./schemas.js";
import { Request, Response } from 'express';

// Create an MCP server
const app = createMcpExpressApp({ host: "0.0.0.0", allowedHosts: ["localhost", "127.0.0.1", "poor-towns-wait.loca.lt"]});

function registerZpDicTools(server: McpServer, rateLimiter: RateLimiter): void {
    server.registerTool(
        "get_word_by_number",
        {
            description: "Retrieve a single word entry by the corresponding word number",
            inputSchema: {
                identifier: z.string().describe("The Identifier of the dictionary to retrieve the word from"),
                wordNumber: z.number().describe("The word number of the word to retrieve")
            },
            outputSchema:
            {
                error: z.string().optional().describe("Error message if the operation failed"),
                message: z.string().optional().describe("Message indicating the result of the operation"),
                data: webFormatDataOutputSchema.optional().describe("Data of the word entry")
            }
        },
        async ({ identifier, wordNumber }) => {
            await rateLimiter.startApiCall();
            const apiResponse = await getWordByWordNumber(identifier, wordNumber);
            await rateLimiter.finishApiCall();
            const result = {
                error: apiResponse.error,
                message: apiResponse.message,
                data: apiResponse.data ? convertWordDataOutput(apiResponse.data) : undefined
            };
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(result)
                }],
                structuredContent: result,
                isError: result.error ? true : false
            };
        }
    );

    server.registerTool(
        "search_words",
        {
            description: "Search words in the dictionary by query parameters",
            inputSchema: {
                identifier: z.string().describe("The Identifier of the dictionary to search words in"),
                queryParameters: queryParametersSchema.describe("Query parameters used to search words")
            },
            outputSchema:
            {
                error: z.string().optional().describe("Error message if the operation failed"),
                message: z.string().optional().describe("Message indicating the result of the operation"),
                data: z.object({
                    words: z.array(webFormatDataOutputSchema).describe("List of retrieved words"),
                    total: z.number().describe("Total number of search results")
                }).optional()
            }
        },
        async ({ identifier, queryParameters }) => {
            await rateLimiter.startApiCall();
            const apiResponse = await searchWords(identifier, convertQueryParameters(queryParameters));
            await rateLimiter.finishApiCall();
            const result = {
                error: apiResponse.error,
                message: apiResponse.message,
                data: apiResponse.data ?
                {
                    words: apiResponse.data.words.map(wordData => convertWordDataOutput(wordData)),
                    total: apiResponse.data.total
                }
                : undefined
            };
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(result)
                }],
                structuredContent: result,
                isError: result.error ? true : false
            };
        }
    );

    server.registerTool(
        "create_word",
        {
            description: "Create a new word entry in the dictionary",
            inputSchema: {
                identifier: z.string().describe("The Identifier of the dictionary to search words in"),
                wordData: webFormatDataInputSchema.describe("Word data to create the entry with")
            },
            outputSchema:
            {
                error: z.string().optional().describe("Error message if the operation failed"),
                message: z.string().optional().describe("Message indicating the result of the operation"),
            }
        },
        async ({ identifier, wordData }) => {
            await rateLimiter.startApiCall();
            const apiResponse = await createNewWord(identifier, convertWordDataInput(wordData));
            await rateLimiter.finishApiCall();
            const result = {
                error: apiResponse.error,
                message: apiResponse.error || `Word #${apiResponse.data?.number} created successfully`,
            };
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(result)
                }],
                structuredContent: result,
                isError: result.error ? true : false
            };
        }
    )

    server.registerTool(
        "delete_word",
        {
            description: "Delete a word entry by the corresponding word number",
            inputSchema: {
                identifier: z.string().describe("The Identifier of the dictionary to delete the word from"),
                wordNumber: z.number().describe("The word number of the word to delete")
            },
            outputSchema:
            {
                error: z.string().optional().describe("Error message if the operation failed"),
                message: z.string().optional().describe("Message indicating the result of the operation"),
            }
        },
        async ({ identifier, wordNumber }) => {
            await rateLimiter.startApiCall();
            const apiResponse = await deleteWord(identifier, wordNumber);
            await rateLimiter.finishApiCall();
            const result = {
                error: apiResponse.error,
                message: apiResponse.error || `Word #${apiResponse.data?.number} deleted successfully`,
            };
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(result)
                }],
                structuredContent: result,
                isError: result.error ? true : false
            };
        }
    );

    server.registerTool(
        "overwrite_word",
        {
            description: "Overwrite a word entry with the corresponding word number in the dictionary. This tool overwrite all fields, including those omitted from the new data. Any missing or empty field in the new data will clear the existing field. To preserve existing data, you must include it in the new data payload.",
            inputSchema: {
                identifier: z.string().describe("The Identifier of the dictionary to overwrite the word in"),
                wordNumber: z.number().describe("The word number of the word to overwrite"),
                wordData: webFormatDataInputSchema.describe("Word data to overwrite the entry with")
            },
            outputSchema:
            {
                error: z.string().optional().describe("Error message if the operation failed"),
                message: z.string().optional().describe("Message indicating the result of the operation"),
            }
        },
        async ({ identifier, wordNumber, wordData }) => {
            await rateLimiter.startApiCall();
            const apiResponse = await overwriteWord(identifier, wordNumber, convertWordDataInput(wordData));
            await rateLimiter.finishApiCall();
            const result = {
                error: apiResponse.error,
                message: apiResponse.error || `Word #${apiResponse.data?.number} overwritten successfully`,
            };
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(result)
                }],
                structuredContent: result,
                isError: result.error ? true : false
            };
        }
    )

    server.registerTool(
        "get_example_sentences",
        {
            description: "Retrieve example sentences that use the word, by the corresponding word number",
            inputSchema: {
                identifier: z.string().describe("The Identifier of the dictionary to retrieve the sentences from"),
                wordNumber: z.number().describe("The word number of the word")
            },
            outputSchema:
            {
                error: z.string().optional().describe("Error message if the operation failed"),
                message: z.string().optional().describe("Message indicating the result of the operation"),
                data: z.array(exampleSentenceSchema).optional().describe("List of retrieved example sentences. Note that the sentence data are not stored in the word data, and are read-only for the api.")
            }
        },
        async ({ identifier, wordNumber }) => {
            await rateLimiter.startApiCall();
            const apiResponse = await getWordByWordNumber(identifier, wordNumber);
            await rateLimiter.finishApiCall();
            const result = {
                error: apiResponse.error,
                message: apiResponse.message,
                data: apiResponse.data ? convertExamplesOutput(apiResponse.data) : undefined
            };
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(result)
                }],
                structuredContent: result,
                isError: result.error ? true : false
            };
        }
    );
}

class RateLimiter
{
    private rateLimitQueue : number[] = [];

    async startApiCall() {
        if (this.rateLimitQueue.length >= 10) {
            const limitTime = this.rateLimitQueue.shift();
            if (limitTime === undefined) {
                return;
            }
            const waitTime = limitTime + 60000 - Date.now();
            if (waitTime <= 0) return;
            console.error(`Rate limiter: waiting for ${waitTime} miliseconds`)
            await new Promise(r => setTimeout(r, waitTime));
        }
    }

    async finishApiCall() {
        this.rateLimitQueue.push(Date.now());
    }
}

const rateLimiter = new RateLimiter();

// Sstart receiving messages on stdin and sending messages on stdout

app.post('/mcp', async (req: Request, res: Response) => {
    // Stateless example: create a transport per request.
    // For stateful mode (sessions), keep a transport instance around and reuse it.
    const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined });

    const server = new McpServer({
        name: "ZpDIC MCP Server",
        version: "1.0.0"
    });

    registerZpDicTools(server, rateLimiter);

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
});

const port = 6767;

app.listen(port, () => {
    console.error(`server running on http://localhost:${port}`);
});

// const transport = new StdioServerTransport();
// server.connect(transport);