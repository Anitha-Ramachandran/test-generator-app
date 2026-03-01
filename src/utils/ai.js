import OpenAI from "openai";

/**
 * Initializes an OpenAI client
 */
export const getAIClient = (aiConfig) => {
    return new OpenAI({
        apiKey: aiConfig.apiKey,
        baseURL: aiConfig.baseURL || undefined,
        // Since we are running in the browser for this demo, we must allow it.
        // In a real app, these calls should be proxied through a backend.
        dangerouslyAllowBrowser: true
    });
};

/**
 * Tests if an AI connection is valid by fetching a cheap model list.
 * Works for standard OpenAI and most OpenAI-compatible APIs (like Together AI if baseUrl is changed).
 */
export const testAIConnection = async (aiConfig) => {
    try {
        const openai = getAIClient(aiConfig);
        // A simple quick call to verify the key
        await openai.models.list();
        return true;
    } catch (error) {
        console.error("AI Connection Test Failed:", error);
        return false;
    }
};

/**
 * Converts a File object to a Base64 encoded string.
 */
export const fileToGenerativePart = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            // The result contains the data URL: "data:image/jpeg;base64,/9j/4AAQSk..."
            const base64Data = reader.result;
            resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

/**
 * Reads a File as plain text.
 */
const fileToText = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
};

/**
 * Generates test cases from a requirement file and user selections.
 * Supports image files (sent as vision input) and any other file type (sent as text).
 * Returns a JSON string containing { rows: [...] } where each row matches the target format's columns.
 */
export const generateTestCases = async (aiConfig, file, jiraId, testTypes, format) => {
    const openai = getAIClient(aiConfig);

    const activeTestTypes = Object.keys(testTypes).filter(k => testTypes[k]).join(", ");

    const formatSpec = format === 'qmetry'
        ? `Qmetry CSV format. Return a JSON object with a "rows" array. Each row must have EXACTLY these keys:
  "Test Case Name", "Description", "Precondition", "Test Steps", "Expected Result", "Status"
  Status should be one of: Draft, Open, Approved, Deprecated.`
        : `ALM Octane CSV format. Return a JSON object with a "rows" array. Each row must have EXACTLY these keys:
  "name", "description", "steps", "phase", "owner"
  phase should be one of: Proposed, Accepted, In Design, Deprecated.`;

    const systemPrompt = `You are an expert QA Engineer.
Analyze the provided requirement for Jira story ${jiraId} and generate comprehensive test cases.
Test types needed: ${activeTestTypes}.

Output format: ${formatSpec}

Generate at least 5 meaningful test cases covering positive, negative, and edge cases.
Do NOT include markdown fences. Return only the raw JSON object.`;

    const isImage = file.type.startsWith('image/');
    let userContent;

    if (isImage) {
        const base64Image = await fileToGenerativePart(file);
        userContent = [
            { type: "text", text: `Analyze this UI screenshot and generate ${format} test cases for: ${activeTestTypes}.` },
            { type: "image_url", image_url: { url: base64Image } },
        ];
    } else {
        let fileText;
        try {
            fileText = await fileToText(file);
        } catch {
            fileText = `[Could not read file content for: ${file.name}]`;
        }
        userContent = `Requirement document (${file.name}):\n\n${fileText}\n\nGenerate ${format} test cases for: ${activeTestTypes}.`;
    }

    try {
        const response = await openai.chat.completions.create({
            model: aiConfig.model || "gpt-4o",
            temperature: 0.2,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userContent },
            ],
            response_format: { type: "json_object" },
        });

        // Convert JSON rows → CSV string
        const raw = response.choices[0]?.message?.content;
        const parsed = JSON.parse(raw);
        const rows = parsed.rows || parsed.testCases || parsed.test_cases || Object.values(parsed)[0];
        if (!Array.isArray(rows) || rows.length === 0) throw new Error("No rows returned by AI");

        const headers = Object.keys(rows[0]);
        const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const csv = [
            headers.join(','),
            ...rows.map(row => headers.map(h => escape(row[h])).join(','))
        ].join('\n');

        return csv;
    } catch (error) {
        console.error("Error generating test cases:", error);
        throw error;
    }
};
