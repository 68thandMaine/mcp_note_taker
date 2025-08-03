import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { fileURLToPath } from 'url';
import path from 'node:path';
import fs from "fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const NOTE_DIR = path.join(__dirname, '../../notes');

export const writeNoteTool = createTool({
    id: 'write',
    description: "Write a new note or overwrite an existing note.",
    inputSchema: z.object({
        title: z.string().nonempty().describe("The title of the note. This will be the file name."),
        content: z.string().nonempty().describe("The markdown content of the note.")
    }),
    outputSchema: z.string().nonempty(),
    execute: async ({ context }) => {
        try {
            const { title, content } = context
            const filePath = path.join(NOTE_DIR, `${title}.md`);
            await fs.mkdir(NOTE_DIR, { recursive: true });
            await fs.writeFile(filePath, content, 'utf-8');
            return `Successfully wrote note: ${title}`;
        } catch (error) {
            console.error("Error writing note:", error);
            throw new Error("Failed to write note");
        }
    }
})