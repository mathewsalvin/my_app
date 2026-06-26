const NVIDIA_API_URL = '/api/nvidia/v1/chat/completions';

// Helper to make direct HTTP fetch calls to NVIDIA Integrate completions API
async function callNvidia(apiKey, prompt) {
  const finalKey = apiKey || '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';
  
  try {
    const response = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${finalKey}`
      },
      body: JSON.stringify({
        model: "meta/llama-3.3-70b-instruct",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 4096,
        temperature: 0.60,
        top_p: 0.95
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.error('NVIDIA API Error details:', errData);
      if (errData?.error?.message) {
        return `API_ERROR: ${errData.error.message}`;
      }
      if (response.status === 401 || response.status === 403) {
        return 'API_KEY_INVALID';
      }
      throw new Error(`HTTP Error ${response.status}`);
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) {
      throw new Error('Empty response from NVIDIA API');
    }
    return reply;
  } catch (error) {
    console.error('Error contacting NVIDIA API:', error);
    return 'NETWORK_ERROR';
  }
}

// Helper to call NVIDIA API with Server-Sent Events (SSE) streaming
async function callNvidiaStream(apiKey, prompt, onChunk) {
  const finalKey = apiKey || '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';
  
  try {
    const response = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${finalKey}`
      },
      body: JSON.stringify({
        model: "meta/llama-3.3-70b-instruct",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 4096,
        temperature: 0.60,
        top_p: 0.95,
        stream: true
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.error('NVIDIA API Error details:', errData);
      if (errData?.error?.message) {
        return `API_ERROR: ${errData.error.message}`;
      }
      if (response.status === 401 || response.status === 403) {
        return 'API_KEY_INVALID';
      }
      return 'NETWORK_ERROR';
    }

    if (!response.body) {
      throw new Error('Response body is not readable');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let accumulated = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // Keep the last incomplete line

      for (const line of lines) {
        const cleanedLine = line.trim();
        if (!cleanedLine) continue;
        if (cleanedLine === 'data: [DONE]') continue;
        if (cleanedLine.startsWith('data: ')) {
          try {
            const dataStr = cleanedLine.slice(6);
            const parsed = JSON.parse(dataStr);
            const content = parsed?.choices?.[0]?.delta?.content || '';
            if (content) {
              accumulated += content;
              onChunk(content);
            }
          } catch (e) {
            console.error('Error parsing SSE line:', cleanedLine, e);
          }
        }
      }
    }
    return accumulated;
  } catch (error) {
    console.error('Error in NVIDIA stream:', error);
    return 'NETWORK_ERROR';
  }
}

export const nvidiaService = {
  // 1. Generate a single snappy tip (15-25 words max) for the homepage tip box
  async generatePersonalizedTip(apiKey, transactions) {
    if (!apiKey) {
      return 'Set your NVIDIA API key in Settings to receive personalized financial advice tips based on your actual data.';
    }

    const txSummary = transactions.slice(0, 30).map(t => 
      `${t.date} | ${t.category} | ${t.type === 'income' ? '+' : '-'}$${t.amount} | ${t.description}`
    ).join('\n');

    const prompt = `You are a brilliant, witty personal finance assistant.
Analyze these recent transactions:
${txSummary}

Provide a single, snappy, highly actionable financial tip (15-25 words max) for the user's homepage dashboard. 
Focus on their spending habits (e.g. eating out, groceries, subscriptions) or saving ideas.
Be engaging, empathetic, and direct. Do not say "Here is your tip:". Just output the tip itself.`;

    const result = await callNvidia(apiKey, prompt);
    if (result === 'API_KEY_MISSING') return 'Add your NVIDIA API Key in Settings to get real-time spending insights.';
    if (typeof result === 'string' && result.startsWith('API_ERROR:')) {
      return `AI Error: ${result.replace('API_ERROR:', '').trim()}`;
    }
    if (result === 'API_KEY_INVALID') return 'Your NVIDIA API key appears to be invalid. Please check it in Settings.';
    if (result === 'NETWORK_ERROR') return 'Unable to connect. Let\'s optimize your budget next time you are online!';
    return result.trim();
  },

  // 2. Generate a detailed monthly audit report
  async generateDetailedReport(apiKey, transactions) {
    if (!apiKey) {
      return `### 🛑 NVIDIA AI Audit Locked
Please add your NVIDIA API key in the **Settings** screen to generate a detailed financial audit report based on your real transactions.

Meanwhile, here are some general recommendations:
1. **Rule of Thumb (50/30/20)**: Aim to put 50% of your net income toward Needs, 30% toward Wants, and 20% toward Savings or debt paydown.
2. **Review Subscriptions**: Audit your repeating expenses to verify if you still use all active subscriptions.
3. **Emergency Fund**: Target 3 to 6 months of living expenses in a high-yield savings account.`;
    }

    const txSummary = transactions.map(t => 
      `${t.date} | ${t.category} | ${t.type === 'income' ? 'Income' : 'Expense'} | $${t.amount} | ${t.description}`
    ).join('\n');

    const prompt = `You are an expert financial auditor and wealth manager.
Analyze the user's transaction logs:
${txSummary}

Generate a comprehensive, beautifully structured financial audit report for the past month.
Include the following sections formatted in clear Markdown:
1. **Executive Spending Summary**: Give a high-level summary of their current situation, saving rate, and key observations.
2. **Category Leak Identification**: Point out 1-2 categories where they are spending excessively compared to peers, calling out specific transactions if appropriate.
3. **Actionable Saving Plan (Next Month)**: Provide 3 concrete, realistic ways to save at least 15% in their main spending areas.
4. **Target Allocations**: Suggest a recommended split (Needs/Wants/Savings) tailored specifically to their current balance.

Make it look premium, professional, and encouraging. Use formatting like bullet points, bold text, and brief tables where useful.`;

    const result = await callNvidia(apiKey, prompt);
    if (typeof result === 'string' && result.startsWith('API_ERROR:')) {
      return `### ❌ NVIDIA API Error\n${result.replace('API_ERROR:', '').trim()}\n\nPlease verify your API key config in Settings.`;
    }
    if (result === 'API_KEY_INVALID') return '### ❌ Invalid API Key\nThe NVIDIA API key entered is invalid. Please update it in Settings.';
    if (result === 'NETWORK_ERROR') return '### 🔌 Network Error\nUnable to generate the detailed audit. Please check your internet connection and try again.';
    return result;
  },

  // 3. Generate a structured plan to achieve a target income goal
  async generateGoalPlan(apiKey, incomeGoal, transactions) {
    if (!apiKey) {
      return `### 🔒 Custom AI Financial Strategy Locked
Please enter your NVIDIA API key on the **Settings** screen to generate a strategic plan for achieving your goal.

**Goal Summary**:
*   **Target Income**: $${incomeGoal.target.toLocaleString()}
*   **Target Date**: ${incomeGoal.date}

*Add your NVIDIA API Key in Settings to receive a custom roadmap with actionable steps.*`;
    }

    const currentBalance = transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);
    const monthlyIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);

    const prompt = `You are a certified financial planner and career strategist.
The user has set a financial income goal:
*   **Target Income**: $${incomeGoal.target.toLocaleString()}
*   **Target Date (Achievement deadline)**: ${incomeGoal.date}
*   **Current estimated monthly income**: $${monthlyIncome.toLocaleString()}
*   **Current net balance**: $${currentBalance.toLocaleString()}

Create a highly detailed, professional, step-by-step financial plan to achieve this goal steadily and quickly.
Structure the plan with the following parts in clean Markdown:
1. **Strategic Assessment**: Feasibility analysis, current gap between actual income and goal, and target growth rate.
2. **Core Career & Business Pathways**: 2-3 specific, actionable suggestions to boost income (e.g., specific skill acquisition, freelancing scaling, promotion negotiation, side projects) based on their profile.
3. **Step-by-Step Milestones**: A timeline of key checkpoints between now and ${incomeGoal.date}.
4. **Savings & Reinvestment Strategy**: How to reallocate extra income to build steady-state wealth quickly.

Ensure the tone is motivating, realistic, and highly professional. Use lists, tables, and bold headers to make it visually engaging.`;

    const result = await callNvidia(apiKey, prompt);
    if (typeof result === 'string' && result.startsWith('API_ERROR:')) {
      return `### ❌ NVIDIA API Error\n${result.replace('API_ERROR:', '').trim()}\n\nPlease verify your API key config in Settings.`;
    }
    if (result === 'API_KEY_INVALID') return '### ❌ Invalid API Key\nThe NVIDIA API key entered is invalid. Please update it in Settings.';
    if (result === 'NETWORK_ERROR') return '### 🔌 Network Connection Interrupted\nFailed to load the goal plan. Please check your network and try again.';
    return result;
  },

  // 4. Chat with financial assistant, grounded with real transaction data
  async chatWithAssistant(apiKey, message, history, transactions, incomeGoal, userName = 'User', onChunk) {
    if (!apiKey) {
      return 'I would love to help you with that! However, I need an NVIDIA API key to process questions about your data. Please go to the **Settings** screen (via bottom bar or drawer) and enter a valid NVIDIA API key to activate my intelligence.';
    }

    const currentBalance = transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);
    const monthlyIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const monthlyExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
      
    const recentTxSummary = transactions.slice(0, 15).map(t => 
      `${t.date} | ${t.category} | ${t.type === 'income' ? 'Income' : 'Expense'} | $${t.amount} | ${t.description}`
    ).join('\n');

    const formattedHistory = history.slice(-10).map(h => 
      `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`
    ).join('\n');

    const prompt = `You are "Antigravity AI", a premium, friendly personal finance assistant and wealth advisor. 
You are speaking to ${userName}. You must ground your answers in their actual financial data.

Here is their current financial summary:
*   **Net Balance**: $${currentBalance.toLocaleString()}
*   **Monthly Income**: $${monthlyIncome.toLocaleString()}
*   **Monthly Expenses**: $${monthlyExpense.toLocaleString()}
*   **Goal**: ${incomeGoal.target ? `Earn $${incomeGoal.target.toLocaleString()} by ${incomeGoal.date}` : 'No active goal set yet'}

Here is a log of their 15 most recent transactions:
${recentTxSummary}

Conversation History:
${formattedHistory}

User's new message: "${message}"

Respond to the user's message as a helpful, professional, and empathetic financial coach.
- If they ask about their transactions, analyze the log and provide exact details (dates, categories, amounts).
- Keep your tone positive and advisory.
- Limit responses to 2-3 paragraphs where possible to fit on a mobile chat screen.
- Use markdown bullet points or bold words to highlight key numbers or recommendations.
- Never make up transactions not listed in the data.`;

    if (onChunk) {
      const result = await callNvidiaStream(apiKey, prompt, onChunk);
      if (result === 'API_KEY_INVALID' || result === 'NETWORK_ERROR' || (typeof result === 'string' && result.startsWith('API_ERROR:'))) {
        if (typeof result === 'string' && result.startsWith('API_ERROR:')) {
          return `I encountered an error from the NVIDIA API:\n\n**${result.replace('API_ERROR:', '').trim()}**\n\nPlease check your key configuration in Settings.`;
        }
        if (result === 'API_KEY_INVALID') return 'It looks like your NVIDIA API key is invalid. Please go to **Settings** and verify your key.';
        if (result === 'NETWORK_ERROR') return 'I am having trouble connecting to my brain. Please check your internet connection.';
      }
      return result;
    } else {
      const result = await callNvidia(apiKey, prompt);
      if (typeof result === 'string' && result.startsWith('API_ERROR:')) {
        return `I encountered an error from the NVIDIA API:\n\n**${result.replace('API_ERROR:', '').trim()}**\n\nPlease check your key configuration in Settings.`;
      }
      if (result === 'API_KEY_INVALID') return 'It looks like your NVIDIA API key is invalid. Please go to **Settings** and verify your key.';
      if (result === 'NETWORK_ERROR') return 'I am having trouble connecting to my brain. Please check your internet connection.';
      return result;
    }
  },

  // 5. Connection Test and Model Listing
  async testConnection(apiKey) {
    if (!apiKey) return { success: false, message: 'API key is empty.' };
    try {
      const response = await fetch(NVIDIA_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "meta/llama-3.3-70b-instruct",
          messages: [{ role: "user", content: "Ping" }],
          max_tokens: 5
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return { success: false, message: data?.error?.message || `HTTP ${response.status}` };
      }
      return { success: true, models: ["meta/llama-3.3-70b-instruct"] };
    } catch (e) {
      return { success: false, message: e.message || 'Network error connecting to NVIDIA API.' };
    }
  }
};
