import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Get the model from environment variable, default to gpt-4
const GPT_MODEL = process.env.OPENAI_MODEL || 'gpt-4';

/**
 * Generate plot options for the next segment
 * @param {string} currentPlot - Current plot summary
 * @param {number} segmentNumber - Current segment number
 * @returns {Promise<Array<string>>} Array of plot option descriptions
 */
export async function generatePlotOptions(currentPlot, segmentNumber) {
  try {
    const prompt = `You are a creative playwright helping to create an interactive theater experience.

Current story so far:
${currentPlot}

We are at segment ${segmentNumber}. Generate exactly 4 diverse and interesting plot options for what could happen next in the next 5 minutes of the play. Each option should be:
- Engaging and dramatic
- Suitable for a 5-minute theater scene
- Different from the others
- Building on the current story

Respond with a JSON object containing a "plotOptions" array with exactly 4 strings. Example format:
{"plotOptions": ["Option 1 description", "Option 2 description", "Option 3 description", "Option 4 description"]}`;

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { role: "system", content: "You are a creative playwright. Always respond with valid JSON objects containing a plotOptions array." },
        { role: "user", content: prompt }
      ],
      temperature: 0.9,
      response_format: { type: "json_object" }
    });

    const response = JSON.parse(completion.choices[0].message.content);
    
    // Extract options from response
    let options = [];
    if (response.plotOptions && Array.isArray(response.plotOptions)) {
      options = response.plotOptions;
    } else if (response.options && Array.isArray(response.options)) {
      options = response.options;
    } else if (Array.isArray(response)) {
      options = response;
    }

    // Ensure we have exactly 4 options
    while (options.length < 4) {
      options.push(`Plot option ${options.length + 1}`);
    }
    
    return options.slice(0, 4);
  } catch (error) {
    console.error('Error generating plot options:', error);
    // Fallback options
    return [
      "Continue the current dramatic tension",
      "Introduce a surprising twist",
      "Develop a romantic subplot",
      "Add comedic relief"
    ];
  }
}

/**
 * Generate a script for a segment based on the winning plot option and user-submitted lines
 * @param {string} currentPlot - Current plot summary
 * @param {string} winningOption - The winning plot option
 * @param {Array<string>} userLines - User-submitted lines to incorporate
 * @param {number} segmentNumber - Current segment number
 * @returns {Promise<string>} Generated script (approximately 5 minutes)
 */
export async function generateScript(currentPlot, winningOption, userLines, segmentNumber) {
  try {
    const userLinesText = userLines.length > 0 
      ? `\n\nUser-submitted lines to incorporate naturally:\n${userLines.map((line, i) => `${i + 1}. "${line}"`).join('\n')}`
      : '';

    const prompt = `You are a playwright writing a script for an interactive theater performance.

The play features exactly 5 characters:
- JAY
- ELIZABETH
- GIOVANNA
- FERNANDO
- AASTHA

Current story so far:
${currentPlot}

For segment ${segmentNumber}, the audience has chosen this plot direction:
"${winningOption}"

Write a complete script for approximately 5 minutes of stage performance that:
1. Follows the chosen plot direction
2. Is approximately 5 minutes long when performed
3. Features dialogue and interactions between the 5 characters: JAY, ELIZABETH, GIOVANNA, FERNANDO, and AASTHA
4. Includes stage directions
5. Incorporates the user-submitted lines naturally (if provided)${userLinesText}
6. Maintains dramatic tension and audience engagement
7. Distributes dialogue fairly among all 5 characters

Format the script with:
- Character names in ALL CAPS (JAY, ELIZABETH, GIOVANNA, FERNANDO, AASTHA) followed by dialogue
- Stage directions in parentheses or italics
- Clear scene transitions

Write the complete script now:`;

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { role: "system", content: "You are an experienced playwright. Write engaging, performable theater scripts." },
        { role: "user", content: prompt }
      ],
      temperature: 0.8,
      max_tokens: 2000
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('Error generating script:', error);
    return `[Script generation error. Please try again.]\n\nJAY: The story continues with "${winningOption}"...`;
  }
}

/**
 * Generate the opening script (pre-determined first 5 minutes)
 * @param {string} genre - Optional genre or theme
 * @returns {Promise<string>} Opening script
 */
export async function generateOpeningScript(genre = 'drama') {
  try {
    const prompt = `Write an engaging opening scene for an interactive theater performance featuring exactly 5 characters:
- JAY
- ELIZABETH
- GIOVANNA
- FERNANDO
- AASTHA

The scene should be approximately 5 minutes long when performed. It should:

1. Introduce all 5 characters (JAY, ELIZABETH, GIOVANNA, FERNANDO, AASTHA) and the setting
2. Establish dramatic tension or intrigue
3. Be approximately 5 minutes of stage time
4. Feature dialogue and interactions between all 5 characters
5. End in a way that sets up multiple possible directions for the story
6. Distribute dialogue fairly among all characters

Genre/Tone: ${genre}

Format with character names in ALL CAPS (JAY, ELIZABETH, GIOVANNA, FERNANDO, AASTHA), dialogue, and stage directions. Write the complete opening script:`;

    const completion = await openai.chat.completions.create({
      model: GPT_MODEL,
      messages: [
        { role: "system", content: "You are an experienced playwright. Write engaging opening scenes." },
        { role: "user", content: prompt }
      ],
      temperature: 0.8,
      max_tokens: 2000
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('Error generating opening script:', error);
    return `[Opening Scene]\n\nJAY: Welcome to our story...\n\nELIZABETH: Where will it lead?\n\nGIOVANNA: (entering) I have no idea.\n\nFERNANDO: But we're all here together.\n\nAASTHA: And that's what matters.\n\n(Scene begins...)`;
  }
}

