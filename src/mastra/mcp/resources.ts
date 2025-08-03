import fs from 'fs/promises';
import path from "path";
import { fileURLToPath } from 'url';
import type { MCPServerResources, Resource } from '@mastra/mcp';
import { title } from 'process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const NOTE_DIR = path.join(__dirname, 'notes');

const listNoteFiles = async (): Promise<Resource[]> => {
    try {
        await fs.mkdir(NOTE_DIR, { recursive: true });
        const files = await fs.readdir(NOTE_DIR);
        return files.filter(file => file.endsWith('.md')).map(file => {
            const title = file.replace('.md', '');
            return {
                uri: `notes://${title}`,
                name: title,
                description: `A note about ${title}`,
                mime_type: 'text/markdown',
            }
    })
    } catch (error) {
        console.error('Error reading note files:', error);
        return [];
    }   
}
    
const readNoteFile = async (uri: string): Promise<string | null> => {
    const title = uri.replace('notes://', '');
    const filePath = path.join(NOTE_DIR, `${title}.md`);
    try {
        return await fs.readFile(filePath, 'utf-8');
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            console.error(`Note file not found: ${filePath}`);
            return null;
        }
        console.error('Error reading note file:', error);
        return null;
    }
}

export const resourceHandlers: MCPServerResources = {
    listResources: listNoteFiles,
    getResourceContent: async ({ uri }: { uri: string }) => {
        const content = await readNoteFile(uri);
        if (content === null) return { text: "" };
        return { text: content };
    },
};