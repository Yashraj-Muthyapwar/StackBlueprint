import type { Section } from "@/lessons/types";

export type TransformerVisualId =
  | "ai-nesting"
  | "prompting-modes"
  | "rnn-vs-transformer"
  | "attention-he"
  | "transformer-pipeline"
  | "transformer-types"
  | "next-token"
  | "word-order"
  | "thor-probability"
  | "shifted-targets"
  | "generation-loop"
  | "tony-memory"
  | "rnn-unrolled"
  | "lstm-gates"
  | "gradient-flow"
  | "translation-order"
  | "encoder-decoder-rnn"
  | "information-path"
  | "chat-interface"
  | "pretrain-finetune"
  | "gpt3-dataset"
  | "build-stages"
  | "training-example"
  | "pytorch-components"
  | "tensor-ranks"
  | "tensor-shapes"
  | "avengers-tensor"
  | "tensor-explorer"
  | "llm-shapes"
  | "tensor-3d-ops"
  | "dot-product"
  | "matrix-multiply"
  | "projection-shapes"
  | "attention-scores"
  | "softmax-calculator"
  | "attention-math-flow"
  | "network-architecture"
  | "deep-network"
  | "training-cycle"
  | "gradient-descent"
  | "forward-graph"
  | "backward-graph"
  | "data-loader"
  | "data-workers";

/** Generic sections reuse the shared lesson renderer; `visual` adds the track's own animations. */
export type TransformerSection =
  | Extract<
      Section,
      {
        kind:
          | "prose"
          | "code"
          | "interactive-code"
          | "table"
          | "callout"
          | "list"
          | "image"
          | "image-carousel"
          | "takeaways"
          | "quiz";
      }
    >
  | { kind: "visual"; id: TransformerVisualId; caption?: string }
  | { kind: "assessment"; assessmentId: "foundations" }
  | { kind: "cheatsheet"; cheatsheetId: "foundations" };

export type TransformerLesson = {
  slug: string;
  title: string;
  subtitle: string;
  sections: TransformerSection[];
};

const SLUG = "introduction-to-llms-and-transformers";

export const whatIsATransformer: TransformerLesson = {
  slug: "introduction-to-llms-and-transformers",
  title: "Introduction to LLMs and Transformers",
  subtitle:
    "Understand LLMs, Transformers, the problem they solve, and their basic internal operation.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: What is a Large Language Model (LLM)?",
      body: [
        "A **Large Language Model** is a neural network trained on large amounts of text data to learn language patterns and perform language-related tasks.",
        "Examples include GPT, Llama and Qwen.",
        "The word **large** refers primarily to the number of parameters in the model.",
        "A **parameter** is a numerical value that the model adjusts during training to improve its predictions.",
      ],
    },
    {
      kind: "visual",
      id: "ai-nesting",
      caption: "Where Transformers and LLMs sit inside AI",
    },
    {
      kind: "prose",
      heading: "What is a Transformer?",
      body: [
        "A **Transformer** is a neural network architecture that uses attention mechanisms to learn relationships between elements in a sequence.",
        "Researchers introduced the Transformer architecture in the 2017 paper Attention Is All You Need. Its original purpose was machine translation.",
        "Many modern LLMs use this architecture.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Important",
      body: "A Transformer is an architecture. An LLM is a language model. Not all Transformers are LLMs, and not all LLMs use Transformers.",
    },
    {
      kind: "prose",
      body: [
        "A GPT-style LLM can complete text, follow an instruction, or follow examples placed in its input.",
      ],
    },
    {
      kind: "visual",
      id: "prompting-modes",
      caption: "Text completion, zero-shot and few-shot prompts",
    },
    {
      kind: "prose",
      heading: "2. WHY: Why do Transformers exist?",
      body: [
        "Before Transformers, developers commonly used Recurrent Neural Networks (RNNs) and Long Short-Term Memory networks (LSTMs) to process sequence data.",
        "These architectures have three important limitations:",
      ],
    },
    {
      kind: "list",
      items: [
        "Sequential processing restricts training parallelism.",
        "Long-distance relationships can be difficult to learn.",
        "Information must pass through multiple recurrent steps.",
      ],
    },
    {
      kind: "prose",
      body: [
        "Transformers address these limitations with a mechanism called **attention**.",
        "Attention enables a token to interact directly with other permitted tokens in the sequence.",
        "This design enables Transformers to process many token positions in parallel during training.",
      ],
    },
    {
      kind: "visual",
      id: "rnn-vs-transformer",
      caption: "Sequential flow in an RNN versus direct flow in a Transformer",
    },
    {
      kind: "prose",
      heading: "3. INTUITION: Understand attention",
      body: [
        "Consider this sentence:",
        "**Thor dropped his hammer because he was tired.**",
        "To interpret the word **he**, the model must identify the relevant context.",
        'An attention mechanism can assign more importance to "Thor" than to "hammer" when processing "he."',
        "The model learns these contextual relationships during training.",
      ],
    },
    {
      kind: "visual",
      id: "attention-he",
      caption: "Attention from the word he to every token",
    },
    {
      kind: "callout",
      tone: "info",
      title: "Mental model",
      body: "Attention helps a model determine which information is relevant to the token it processes.",
    },
    {
      kind: "prose",
      heading: "4. HOW: How does a Transformer-based LLM work?",
      body: ["A GPT-style language model processes text through the following stages."],
    },
    {
      kind: "table",
      caption: "The stages of a GPT-style model",
      headers: ["Component", "Function"],
      rows: [
        ["Tokenizer", "Divides text into tokens and assigns numerical IDs."],
        ["Embedding layer", "Converts token IDs into numerical vectors."],
        ["Positional information", "Provides information about token order."],
        ["Attention", "Learns contextual relationships between tokens."],
        ["Feed-forward network", "Transforms token representations."],
        ["Output layer", "Calculates scores for possible next tokens."],
        ["Softmax", "Converts scores into probabilities."],
      ],
    },
    {
      kind: "visual",
      id: "transformer-pipeline",
      caption: 'Following "I love learning" through the stages',
    },
    {
      kind: "prose",
      body: [
        "After the model selects a token, it adds that token to the input sequence. It then repeats the process.",
        "This is called **autoregressive generation**.",
      ],
    },
    {
      kind: "prose",
      heading: "Types of Transformers",
      body: [],
    },
    {
      kind: "visual",
      id: "transformer-types",
      caption: "Encoder-only, decoder-only and encoder-decoder Transformers",
    },
    {
      kind: "prose",
      body: ["Our primary project will use a **decoder-only Transformer**, similar to GPT."],
    },
    {
      kind: "prose",
      heading: "5. EXAMPLE: Next-token prediction",
      body: [
        "Suppose an LLM receives the following input:",
        "**I love learning**",
        "The model calculates probabilities for possible next tokens.",
      ],
    },
    {
      kind: "table",
      caption: "Hypothetical probability distribution",
      headers: ["Token", "Probability"],
      rows: [
        ["AI", "45%"],
        ["Python", "30%"],
        ["Math", "15%"],
        ["Science", "8%"],
        ["Cooking", "2%"],
      ],
    },
    {
      kind: "prose",
      body: ["### Python implementation"],
    },
    {
      kind: "interactive-code",
      caption: "Greedy decoding over a hypothetical distribution",
      code: `probabilities = {
    "AI": 0.45,
    "Python": 0.30,
    "Math": 0.15,
    "Science": 0.08,
    "Cooking": 0.02,
}

next_token = max(probabilities, key=probabilities.get)

print(next_token)`,
    },
    { kind: "code", language: "text", caption: "Output", code: "AI" },
    {
      kind: "prose",
      body: [
        "The program selects the token with the highest probability. This method is called **greedy decoding**.",
        "The updated sequence becomes:",
        "**I love learning AI**",
        "The model can then predict the next token.",
      ],
    },
    {
      kind: "visual",
      id: "next-token",
      caption: "Choosing a token and extending the sequence",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Token selection only",
      body: "This example demonstrates token selection only. A real Transformer calculates these probabilities through trained neural network layers.",
    },
    {
      kind: "prose",
      heading: "6. TRADE-OFFS",
      body: [],
    },
    {
      kind: "table",
      caption: "Advantages and limitations",
      headers: ["Advantages", "Limitations"],
      rows: [
        [
          "Captures long-distance relationships",
          "Standard full attention is computationally expensive.",
        ],
        ["Supports parallel processing during training", "Can require significant memory."],
        ["Scales to large models", "Large-scale training requires extensive resources."],
        ["Learns contextual representations", "Can generate incorrect information."],
        ["Supports multiple language tasks", "Autoregressive generation is sequential."],
      ],
    },
    {
      kind: "takeaways",
      items: [
        "**LLM**: A large neural language model.",
        "**Transformer**: A neural network architecture.",
        "**Parameter**: A numerical value adjusted during training.",
        "**Token**: A unit of text processed by the model.",
        "**Attention**: A mechanism that combines relevant contextual information.",
        "**Autoregressive generation**: Generates new tokens based on preceding tokens.",
        "**Core mental model**: A GPT-style LLM uses the Transformer architecture to process contextual information and predict the next token in a sequence.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: `${SLUG}-q1`,
          question: "Which statement is correct?",
          options: [
            "A Transformer is a language model and an LLM is an architecture",
            "A Transformer is an architecture and an LLM is a language model",
            "Every LLM uses a Transformer, and every Transformer is an LLM",
            "Transformers can only be used for translation",
          ],
          correctIndex: 1,
          explanation:
            "A Transformer is an architecture. An LLM is a language model. Not all Transformers are LLMs, and not all LLMs use Transformers.",
        },
        {
          id: `${SLUG}-q2`,
          question: "Why can a Transformer be trained with more parallelism than an RNN?",
          options: [
            "It has fewer parameters than an RNN",
            "Attention lets many token positions be processed in parallel during training",
            "It ignores the order of tokens completely",
            "It only reads the first and last token",
          ],
          correctIndex: 1,
          explanation:
            "An RNN needs the hidden state from the previous step, so positions run one after another. Attention lets a token interact directly with other permitted tokens, so many positions are processed together during training.",
        },
        {
          id: `${SLUG}-q3`,
          question:
            'In "Thor dropped his hammer because he was tired", what should attention do when processing "he"?',
          options: [
            "Give equal importance to every token",
            "Ignore every other token",
            'Give more importance to the relevant context, such as "Thor"',
            'Replace "he" with "hammer"',
          ],
          correctIndex: 2,
          explanation:
            "Attention helps the model decide which information is relevant to the token it processes. The model learns these relationships during training.",
        },
        {
          id: `${SLUG}-q4`,
          question:
            "A model's probabilities for the next token are AI 45%, Python 30%, Math 15%, Science 8%, Cooking 2%. Greedy decoding selects which token?",
          options: ["Cooking", "Python", "AI", "Math"],
          correctIndex: 2,
          explanation:
            "Greedy decoding selects the token with the highest probability, which is AI. The token is then added to the sequence and the process repeats.",
        },
      ],
    },
  ],
};

export const sequenceDataAndNextToken: TransformerLesson = {
  slug: "sequence-data-and-next-token-prediction",
  title: "Sequence Data and Next-Token Prediction",
  subtitle:
    "Understand sequence data, language modeling, next-token prediction, self-supervised learning and autoregressive generation.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: Sequence data and language modeling",
      body: [
        "**Sequence data** is data in which the order of elements carries information.",
        "Examples include text, audio, time-series data and event logs.",
        "**Language modeling** is the process of learning probability distributions over token sequences.",
        "GPT uses **next-token prediction** as its primary pretraining objective. It learns to predict the next token based on the preceding tokens.",
      ],
    },
    {
      kind: "prose",
      heading: "2. WHY: Order and context carry meaning",
      body: ["The meaning of text depends on the order and context of its tokens.", "Consider:"],
    },
    { kind: "list", items: ["The dog chased the cat.", "The cat chased the dog."] },
    {
      kind: "prose",
      body: ["Both sentences contain the same words. However, their meanings are different."],
    },
    { kind: "visual", id: "word-order", caption: "Same words, different order, different meaning" },
    {
      kind: "prose",
      body: [
        "Instead of manually programming language rules, GPT learns language patterns through next-token prediction.",
        "This helps the model learn grammar, context and relationships between concepts.",
      ],
    },
    {
      kind: "callout",
      tone: "violet",
      title: "Emergent behavior",
      body: "The ability to perform tasks without explicit training is known as emergent behavior. For instance, GPT can execute language translation even though it was trained solely on next-word prediction.",
    },
    {
      kind: "prose",
      heading: "3. INTUITION: Guess the next token",
      body: ["Consider the following incomplete sentence:", "**Thor lifted his ...**"],
    },
    { kind: "visual", id: "thor-probability", caption: "Possible next-token probabilities" },
    {
      kind: "prose",
      body: [
        "The model uses the preceding tokens and its learned parameters to calculate these probabilities.",
        "It does not require a manually programmed rule that connects Thor to his hammer.",
      ],
    },
    {
      kind: "prose",
      heading: "4. HOW: Training and inference",
      body: [
        "### A. Training",
        "Consider the training sequence:",
        "**I love learning about AI**",
        "The training process shifts the target sequence by one position.",
      ],
    },
    {
      kind: "table",
      caption: "Inputs and targets",
      headers: ["Input token", "Target token"],
      rows: [
        ["I", "love"],
        ["love", "learning"],
        ["learning", "about"],
        ["about", "AI"],
      ],
    },
    {
      kind: "visual",
      id: "shifted-targets",
      caption: "One training pass over the shifted sequence",
    },
    {
      kind: "prose",
      body: ["The model performs the following operations:"],
    },
    {
      kind: "list",
      items: [
        "Calculate next-token predictions.",
        "Compare predictions with the target tokens.",
        "Calculate the prediction error (loss).",
        "Update the model parameters to reduce the loss.",
      ],
    },
    {
      kind: "prose",
      body: [
        "The target tokens come directly from the training text. This removes the need for manual labeling.",
        "This method is called **self-supervised learning**.",
        "### B. Inference",
        "During inference, the trained model generates one token at a time.",
      ],
    },
    { kind: "visual", id: "generation-loop", caption: "Generating one token at a time" },
    {
      kind: "prose",
      body: [
        "Each generated token becomes part of the input for the next prediction.",
        "This is called **autoregressive generation**.",
      ],
    },
    {
      kind: "table",
      caption: "Training and inference",
      headers: ["Training", "Inference"],
      rows: [
        ["Learns language patterns", "Generates predictions"],
        ["Updates parameters", "Uses existing parameters"],
        ["Uses known target tokens", "Predicts unknown tokens"],
        ["Processes token positions in parallel", "Generates tokens sequentially"],
      ],
    },
    {
      kind: "prose",
      heading: "5. EXAMPLE: PyTorch",
      body: ["Prepare input and target tokens for next-token prediction."],
    },
    {
      kind: "code",
      language: "python",
      caption: "Shifting a token sequence by one position",
      code: `import torch

# Numerical token IDs
tokens = torch.tensor([10, 20, 30, 40, 50])

inputs = tokens[:-1]
targets = tokens[1:]

print(inputs)
print(targets)`,
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: `tensor([10, 20, 30, 40])
tensor([20, 30, 40, 50])`,
    },
    {
      kind: "prose",
      body: [
        "Each input position has a corresponding next-token target.",
        "This is the foundation of the GPT training data pipeline that we will build in Module 2.",
      ],
    },
    { kind: "prose", heading: "6. TRADE-OFFS", body: [] },
    {
      kind: "table",
      caption: "Advantages and limitations",
      headers: ["Advantages", "Limitations"],
      rows: [
        ["No manual labeling required", "Requires large amounts of data at scale"],
        ["Learns contextual relationships", "Can generate incorrect information"],
        ["Supports parallel training", "Sequential generation increases latency"],
      ],
    },
    {
      kind: "takeaways",
      items: [
        "**Sequence data** contains order-dependent information.",
        "GPT learns through **next-token prediction**.",
        "Training targets come from the original text.",
        "**Autoregressive generation** produces one token at a time.",
        "**Core mental model**: GPT learns to predict the next token during training and repeatedly uses this capability during inference.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "sequence-data-and-next-token-prediction-q1",
          question:
            "For the token IDs [10, 20, 30, 40, 50], what are inputs = tokens[:-1] and targets = tokens[1:]?",
          options: [
            "inputs [10, 20, 30, 40] and targets [20, 30, 40, 50]",
            "inputs [20, 30, 40, 50] and targets [10, 20, 30, 40]",
            "inputs [10, 20, 30, 40, 50] and targets [50]",
            "inputs [10] and targets [20, 30, 40, 50]",
          ],
          correctIndex: 0,
          explanation:
            "tokens[:-1] drops the last token and tokens[1:] drops the first, so each input position lines up with the next token.",
        },
        {
          id: "sequence-data-and-next-token-prediction-q2",
          question: "Why is next-token prediction called self-supervised learning?",
          options: [
            "People label every sentence by hand",
            "The target tokens come directly from the training text",
            "The model never updates its parameters",
            "The model needs no training data",
          ],
          correctIndex: 1,
          explanation: "The next token in the text is the target, so no manual labeling is needed.",
        },
        {
          id: "sequence-data-and-next-token-prediction-q3",
          question: "Which statement describes inference?",
          options: [
            "It updates parameters using known target tokens",
            "It generates tokens one at a time using existing parameters",
            "It processes every future token in parallel",
            "It removes earlier tokens after each step",
          ],
          correctIndex: 1,
          explanation:
            "Inference uses the trained parameters and appends each generated token to the input for the next prediction.",
        },
        {
          id: "sequence-data-and-next-token-prediction-q4",
          question: 'What do "The dog chased the cat" and "The cat chased the dog" show?',
          options: [
            "Word order does not matter to meaning",
            "Different words always give different meanings",
            "The same words in a different order can mean something different",
            "Only the first word affects the meaning",
          ],
          correctIndex: 2,
          explanation: "Order carries information, which is what makes text sequence data.",
        },
      ],
    },
  ],
};

export const limitationsOfRnnsAndLstms: TransformerLesson = {
  slug: "limitations-of-rnns-and-lstms",
  title: "Limitations of RNNs and LSTMs",
  subtitle:
    "Understand how RNNs and LSTMs process sequences, their limitations and why Transformers provide an alternative.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: RNNs and LSTMs",
      body: [
        "### Recurrent Neural Network (RNN)",
        "An **RNN** is a neural network architecture that processes sequence data one element at a time.",
        "It maintains a **hidden state**, a numerical representation of information from previous time steps.",
        "### Long Short-Term Memory (LSTM)",
        "An **LSTM** is a specialized type of RNN that uses a **memory cell** and **gates** to retain or remove information.",
        "It reduces some of the memory limitations of standard RNNs.",
      ],
    },
    {
      kind: "table",
      caption: "RNN and LSTM",
      headers: ["RNN", "LSTM"],
      rows: [
        ["Uses a hidden state", "Uses a hidden state and cell state"],
        ["Simple architecture", "More complex architecture"],
        ["Struggles with long-term dependencies", "Better at retaining long-term information"],
      ],
    },
    {
      kind: "prose",
      heading: "2. WHY: Why were they necessary?",
      body: [
        "Traditional feed-forward neural networks do not inherently maintain information from previous inputs.",
        "Consider the sentence:",
        "**Thor picked up his hammer because he needed it.**",
        'To understand the word "it," a model must retain information about "hammer."',
        "RNNs introduced a mechanism to carry information between time steps. LSTMs improved this mechanism to retain information across longer sequences.",
      ],
    },
    {
      kind: "prose",
      heading: "3. INTUITION: Tony reads a message",
      body: ["Imagine Tony Stark receives a message one word at a time."],
    },
    {
      kind: "list",
      items: [
        "**RNN**: Tony updates a mental summary after each word. Some earlier information can disappear as he processes more words.",
        "**LSTM**: Tony uses a notebook to retain important information and remove unnecessary information.",
        "**Transformer**: Tony can examine the relevant words within the available context directly.",
      ],
    },
    { kind: "visual", id: "tony-memory", caption: "Three ways of holding on to context" },
    {
      kind: "callout",
      tone: "info",
      title: "The key difference",
      body: "The main difference is how each architecture accesses contextual information.",
    },
    {
      kind: "prose",
      heading: "4. HOW: Internal working",
      body: ["### A. How an RNN works", "An RNN receives two inputs at each time step:"],
    },
    {
      kind: "list",
      items: ["The current input token representation.", "The previous hidden state."],
    },
    { kind: "prose", body: ["It uses these inputs to calculate a new **hidden state**."] },
    { kind: "visual", id: "rnn-unrolled", caption: "Sequential hidden state updates" },
    {
      kind: "callout",
      tone: "violet",
      title: "The hidden state calculation",
      body: "hₜ = tanh(Wₓxₜ + Wₕhₜ₋₁ + b)",
    },
    {
      kind: "table",
      caption: "Reading the equation",
      headers: ["Symbol", "Meaning"],
      rows: [
        ["xₜ", "Current input"],
        ["hₜ₋₁", "Previous hidden state"],
        ["hₜ", "Updated hidden state"],
        ["Wₓ, Wₕ", "Trainable weight matrices"],
        ["b", "Bias"],
        ["tanh", "Activation function"],
      ],
    },
    {
      kind: "prose",
      body: [
        "You do not need to memorize this equation now. Focus on the dependency between the current and previous hidden states.",
        "### B. How an LSTM improves memory",
        "An LSTM introduces a **cell state**, which provides a dedicated path for carrying information across time steps.",
        "It uses three **gates** to control information flow.",
      ],
    },
    { kind: "visual", id: "lstm-gates", caption: "Simplified LSTM memory mechanism" },
    {
      kind: "table",
      caption: "The three gates",
      headers: ["Gate", "Function"],
      rows: [
        ["Forget gate", "Controls how much existing memory to retain."],
        ["Input gate", "Controls how much new information to store."],
        ["Output gate", "Controls how much memory information to expose in the hidden state."],
      ],
    },
    {
      kind: "prose",
      body: [
        "Unlike a standard RNN, an LSTM can maintain important information through a dedicated memory path.",
        "However, it still processes the sequence sequentially.",
        "### C. Three major limitations",
        "**1. Vanishing and exploding gradients**",
        "During training, gradients pass backward through multiple recurrent time steps.",
        "Repeated mathematical operations can cause gradients to become extremely small or extremely large.",
      ],
    },
    { kind: "visual", id: "gradient-flow", caption: "Gradient behavior across time steps" },
    {
      kind: "prose",
      body: [
        "**Vanishing gradients** make it difficult to learn relationships across distant time steps.",
        "LSTMs reduce the vanishing gradient problem through their cell state. They do not eliminate it in all situations.",
        "**2. Limited training parallelism**",
        "An RNN or LSTM must calculate the previous hidden state before it can calculate the next hidden state.",
        "This dependency restricts parallel processing across sequence positions.",
        "**3. Long-distance dependencies**",
        "Information from an early token must pass through many recurrent steps to reach a later token.",
        "Longer sequences make it more difficult to preserve relevant information.",
        "Translation shows why context matters. Translating word by word does not work, because some output words need input words from earlier or later positions.",
      ],
    },
    {
      kind: "visual",
      id: "translation-order",
      caption: "Word-by-word translation versus correct translation",
    },
    {
      kind: "prose",
      body: [
        "Before Transformers, **encoder-decoder RNNs** were a popular choice for machine translation. The encoder compresses the input into a hidden state, and the decoder generates the translation from it, token by token.",
      ],
    },
    {
      kind: "visual",
      id: "encoder-decoder-rnn",
      caption: "An encoder-decoder RNN translating a sentence",
    },
    { kind: "prose", body: ["### How Transformers address these limitations"] },
    {
      kind: "visual",
      id: "information-path",
      caption: "Indirect information path versus direct attention path",
    },
    {
      kind: "prose",
      body: [
        "Transformers remove the recurrent hidden state dependency. This enables parallel processing across token positions during training.",
      ],
    },
    {
      kind: "prose",
      heading: "5. EXAMPLE: PyTorch",
      body: ["Run the same input through an RNN and an LSTM and compare what comes back."],
    },
    {
      kind: "code",
      language: "python",
      caption: "RNN and LSTM output shapes",
      code: `import torch
import torch.nn as nn

# Shape: (batch_size, sequence_length, input_size)
x = torch.randn(1, 4, 8)

rnn = nn.RNN(
    input_size=8,
    hidden_size=16,
    batch_first=True
)

lstm = nn.LSTM(
    input_size=8,
    hidden_size=16,
    batch_first=True
)

rnn_output, h_rnn = rnn(x)

lstm_output, (h_lstm, c_lstm) = lstm(x)

print(rnn_output.shape)
print(lstm_output.shape)
print(h_lstm.shape)
print(c_lstm.shape)`,
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: `torch.Size([1, 4, 16])
torch.Size([1, 4, 16])
torch.Size([1, 1, 16])
torch.Size([1, 1, 16])`,
    },
    {
      kind: "prose",
      body: [
        "Both architectures process four input elements and produce 16 numerical features per time step.",
        "The important difference is their final states:",
      ],
    },
    {
      kind: "list",
      items: ["`RNN` returns a hidden state.", "`LSTM` returns a hidden state and a cell state."],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Still sequential",
      body: "Although PyTorch receives the complete input tensor, the recurrent calculations across time steps remain sequential.",
    },
    { kind: "prose", heading: "6. TRADE-OFFS", body: [] },
    {
      kind: "table",
      caption: "RNN, LSTM and Transformer",
      headers: ["Property", "RNN", "LSTM", "Transformer"],
      rows: [
        ["Long-term dependencies", "Limited", "Improved", "Stronger"],
        ["Training parallelism across positions", "Limited", "Limited", "High"],
        ["Information flow", "Sequential", "Sequential", "Direct attention"],
        ["Time complexity with sequence length (see note)", "O(n)", "O(n)", "O(n²)"],
        ["Architecture complexity", "Low", "Moderate", "High"],
        [
          "Suitable applications",
          "Simple sequences",
          "Time-series models",
          "Large language models",
        ],
      ],
    },
    {
      kind: "prose",
      body: [
        "Note: the time complexity row assumes fixed representation dimensions and standard full attention.",
        "Transformers improve parallelism and contextual relationships, but standard attention has a quadratic computational cost with respect to sequence length.",
        "RNNs and LSTMs remain useful for certain streaming and resource-constrained applications.",
      ],
    },
    {
      kind: "takeaways",
      items: [
        "RNNs carry information through **hidden states**.",
        "LSTMs introduce **cell states** and **gates** to improve memory.",
        "Both architectures have sequential dependencies.",
        "Transformers use **attention** to access contextual information directly.",
        "Transformers improve training parallelism at the cost of more expensive standard attention.",
        "**Core mental model**: RNNs and LSTMs carry information through time steps. Transformers access relevant contextual information through attention.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "limitations-of-rnns-and-lstms-q1",
          question:
            "x has shape (1, 4, 8) and goes into nn.LSTM(input_size=8, hidden_size=16, batch_first=True). What shape is the output tensor?",
          options: ["(1, 4, 8)", "(1, 4, 16)", "(1, 1, 16)", "(4, 1, 16)"],
          correctIndex: 1,
          explanation:
            "There is one sequence of 4 time steps, and each step produces 16 features. The final states have shape (1, 1, 16).",
        },
        {
          id: "limitations-of-rnns-and-lstms-q2",
          question: "Which LSTM gate controls how much existing memory to retain?",
          options: ["Output gate", "Input gate", "Forget gate", "Softmax gate"],
          correctIndex: 2,
          explanation:
            "The forget gate retains or removes existing memory. The input gate adds new information.",
        },
        {
          id: "limitations-of-rnns-and-lstms-q3",
          question: "Which line correctly unpacks the result of an LSTM?",
          options: [
            "output = lstm(x)",
            "output, h = lstm(x)",
            "output, (h, c) = lstm(x)",
            "(output, h), c = lstm(x)",
          ],
          correctIndex: 2,
          explanation:
            "An LSTM returns the output plus a tuple of the hidden state and the cell state.",
        },
        {
          id: "limitations-of-rnns-and-lstms-q4",
          question:
            "Why can't an LSTM process all positions of a sequence in parallel during training?",
          options: [
            "Its gates remove all earlier tokens",
            "Each hidden state depends on the previous hidden state",
            "It only accepts one sequence per dataset",
            "Its attention cost is quadratic",
          ],
          correctIndex: 1,
          explanation:
            "The previous hidden state must be calculated before the next one. The cell state improves memory but does not remove this dependency.",
        },
      ],
    },
  ],
};

export const llmApplicationsAndLifecycle: TransformerLesson = {
  slug: "llm-applications-datasets-and-development-lifecycle",
  title: "LLM Applications, Datasets and Development Lifecycle",
  subtitle:
    "Understand LLM applications, training datasets and the stages involved in building an LLM.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: Applications, datasets and lifecycle",
      body: [
        "An **LLM** is a general-purpose language model that developers can adapt to different language-related tasks.",
        "A **dataset** is an organized collection of data that developers use to train, validate or test a model.",
        "The **LLM development lifecycle** is the sequence of stages through which developers build, train, adapt, evaluate and deploy a language model.",
      ],
    },
    {
      kind: "prose",
      heading: "2. WHY: Why are LLMs useful?",
      body: [
        "Traditional machine learning often requires a separate model for each task. An LLM can learn general language patterns during pretraining and use this knowledge for multiple tasks.",
      ],
    },
    {
      kind: "table",
      caption: "LLM applications",
      headers: ["Application", "Example"],
      rows: [
        ["Text generation", "Generate emails and documents"],
        ["Summarization", "Summarize technical reports"],
        ["Classification", "Identify spam emails"],
        ["Translation", "Translate between languages"],
        ["Code generation", "Generate Python or SQL code"],
        ["Question answering", "Answer questions about documents"],
        ["Information extraction", "Extract names and values from text"],
      ],
    },
    {
      kind: "prose",
      body: ["Developers can adapt the same pretrained model to several of these applications."],
    },
    { kind: "visual", id: "chat-interface", caption: "Natural language in, natural language out" },
    {
      kind: "prose",
      heading: "3. INTUITION: Tony Stark builds an assistant",
      body: ["Imagine Tony Stark develops a new AI assistant."],
    },
    {
      kind: "list",
      items: [
        "**Pretraining**: The assistant learns general knowledge and language patterns from books, articles and code.",
        "**Fine-tuning**: Tony trains the assistant to follow specific instructions.",
        "**Evaluation**: Tony checks the accuracy and quality of its responses.",
        "**Deployment**: Tony integrates the assistant into his systems.",
      ],
    },
    { kind: "visual", id: "pretrain-finetune", caption: "From raw text to a fine-tuned model" },
    {
      kind: "callout",
      tone: "info",
      title: "The key idea",
      body: "The assistant acquires general capabilities before it learns specialized tasks.",
    },
    {
      kind: "prose",
      heading: "4. HOW: Internal working",
      body: [
        "### A. Datasets used in LLM development",
        "Different stages require different types of data.",
      ],
    },
    {
      kind: "table",
      caption: "Dataset types",
      headers: ["Dataset type", "Example", "Purpose"],
      rows: [
        ["Unlabeled text", "Books and articles", "Pretraining"],
        ["Source code", "Python files", "Learning code patterns"],
        ["Classification data", "Email and spam label", "Classification fine-tuning"],
        ["Instruction data", "Question and answer pairs", "Instruction fine-tuning"],
        ["Preference data", "Preferred and rejected responses", "Preference optimization"],
      ],
    },
    {
      kind: "prose",
      body: [
        "During pretraining, the model creates next-token targets from the original text through **self-supervised learning**.",
        "As a real example, this is the pretraining data reported for GPT-3.",
      ],
    },
    {
      kind: "visual",
      id: "gpt3-dataset",
      caption: "GPT-3 pretraining data (Brown et al., 2020)",
    },
    {
      kind: "prose",
      body: [
        "### Data quality",
        "A large dataset does not automatically produce a better model.",
        "Developers must consider:",
      ],
    },
    {
      kind: "list",
      items: [
        "**Quality**: Remove corrupted and low-quality content.",
        "**Diversity**: Include different topics, languages and writing styles.",
        "**Deduplication**: Remove unnecessary duplicate content.",
        "**Privacy**: Protect sensitive personal information.",
        "**Data leakage**: Prevent evaluation data from entering the training dataset.",
      ],
    },
    {
      kind: "prose",
      body: ["Data quality affects what the model learns and how well it performs."],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Important note",
      body: "[Dolma: An Open Corpus of Three Trillion Tokens for LLM Pretraining Research](https://arxiv.org/abs/2402.00159) by Soldaini et al., 2024.",
    },
    { kind: "prose", body: ["### B. LLM development lifecycle"] },
    {
      kind: "list",
      items: [
        "**01. Data preparation**: Collect, clean and tokenize text.",
        "**02. Architecture implementation**: Build the Transformer model.",
        "**03. Pretraining**: Learn general language patterns.",
        "**04. Fine-tuning and alignment**: Adapt the model to specific tasks.",
        "**05. Evaluation**: Measure quality, accuracy and safety.",
        "**06. Deployment and monitoring**: Serve predictions and monitor performance.",
      ],
    },
    { kind: "visual", id: "build-stages", caption: "Three stages of coding an LLM" },
    { kind: "prose", body: ["### C. Pretraining vs. fine-tuning"] },
    { kind: "visual", id: "training-example", caption: "What each stage learns from" },
    {
      kind: "table",
      caption: "Pretraining and fine-tuning",
      headers: ["Property", "Pretraining", "Fine-tuning"],
      rows: [
        ["Starting point", "Typically random weights", "Pretrained weights"],
        ["Objective", "General language learning", "Task adaptation"],
        ["Dataset size", "Usually very large", "Usually smaller"],
        ["Computational cost", "Very high at scale", "Generally lower"],
        ["Result", "Base model", "Adapted model"],
      ],
    },
    {
      kind: "prose",
      body: ["Fine-tuning does not require training the model from scratch again."],
    },
    {
      kind: "prose",
      heading: "5. EXAMPLE: Build a customer support LLM",
      body: ["Assume a company wants to develop a customer support assistant."],
    },
    {
      kind: "table",
      caption: "Stages for a customer support assistant",
      headers: ["Stage", "Implementation"],
      rows: [
        ["Data preparation", "Collect and clean relevant text"],
        ["Architecture", "Build a GPT-style Transformer"],
        ["Pretraining", "Learn general language patterns"],
        ["Fine-tuning", "Train on customer support conversations"],
        ["Evaluation", "Check response accuracy and relevance"],
        ["Deployment", "Expose the model through an API"],
        ["Monitoring", "Track errors, latency and response quality"],
      ],
    },
    { kind: "prose", heading: "6. TRADE-OFFS", body: [] },
    {
      kind: "table",
      caption: "Choosing an approach",
      headers: ["Approach", "Advantage", "Limitation"],
      rows: [
        ["Train from scratch", "Full control over the model", "High computational cost"],
        [
          "Fine-tune a pretrained model",
          "Reduces training cost",
          "Inherits base model limitations",
        ],
        [
          "Use larger datasets",
          "Broader potential knowledge",
          "Higher storage and processing costs",
        ],
        [
          "Use curated datasets",
          "Better control over data quality",
          "Requires data preparation effort",
        ],
      ],
    },
    {
      kind: "prose",
      body: [
        "For most commercial applications, adapting an existing pretrained model is more practical than training a large model from scratch.",
      ],
    },
    {
      kind: "takeaways",
      items: [
        "LLMs can support multiple language-related tasks.",
        "**Dataset quality** affects model performance.",
        "**Pretraining** develops general language capabilities.",
        "**Fine-tuning** adapts these capabilities to specific tasks.",
        "Evaluation, deployment and monitoring complete the development lifecycle.",
        "**Core mental model**: Pretraining teaches general capabilities. Fine-tuning teaches specialized behavior. Evaluation measures how well the model performs.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "llm-applications-datasets-and-development-lifecycle-q1",
          question: "Which data is typically used for pretraining?",
          options: [
            "A small set of preferred and rejected responses",
            "Large amounts of unlabeled text such as books and articles",
            "Only the final test set",
            "Emails with spam labels only",
          ],
          correctIndex: 1,
          explanation:
            "Pretraining uses large unlabeled text, and the next token in the text serves as the target.",
        },
        {
          id: "llm-applications-datasets-and-development-lifecycle-q2",
          question: "What does fine-tuning typically start from?",
          options: [
            "Random weights",
            "Pretrained weights",
            "An empty tokenizer",
            "The test dataset",
          ],
          correctIndex: 1,
          explanation:
            "Pretraining typically starts from random weights. Fine-tuning starts from pretrained weights and adapts them to a task.",
        },
        {
          id: "llm-applications-datasets-and-development-lifecycle-q3",
          question:
            "A company wants a customer support assistant without a large training budget. What is usually most practical?",
          options: [
            "Train a large model from scratch",
            "Fine-tune an existing pretrained model on support conversations",
            "Train only on the test set",
            "Skip evaluation to save cost",
          ],
          correctIndex: 1,
          explanation:
            "Adapting a pretrained model costs less, although it inherits the limitations of the base model.",
        },
        {
          id: "llm-applications-datasets-and-development-lifecycle-q4",
          question:
            "Test examples are accidentally included in the training data. What is the main problem?",
          options: [
            "The model trains more slowly",
            "The test score no longer measures performance on unseen data",
            "The tokenizer stops working",
            "The model can no longer be deployed",
          ],
          correctIndex: 1,
          explanation:
            "This is data leakage. The model has already seen the examples, so the score looks better than real performance.",
        },
      ],
    },
  ],
};

export const pytorchAndTensorDimensions: TransformerLesson = {
  slug: "pytorch-vectors-matrices-and-tensor-dimensions",
  title: "PyTorch, Vectors, Matrices and Tensor Dimensions",
  subtitle:
    "Understand tensors, their dimensions and how Transformers use them to represent and process data.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: PyTorch and tensors",
      body: [
        "**PyTorch** is an open-source deep learning framework that developers use to build, train and deploy neural networks.",
        "It provides three core components.",
      ],
    },
    { kind: "visual", id: "pytorch-components", caption: "The three core components of PyTorch" },
    { kind: "prose", body: ["### Why PyTorch for Transformers?"] },
    {
      kind: "list",
      items: [
        "Supports efficient CPU and GPU computations.",
        "Automatically calculates gradients.",
        "Enables custom neural network implementations.",
        "Provides reusable components through `torch.nn`.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### What is a tensor?",
        "A **tensor** is a multidimensional numerical data structure.",
        "Scalars, vectors and matrices are tensors with different numbers of dimensions.",
      ],
    },
    { kind: "visual", id: "tensor-ranks", caption: "Tensors with different numbers of dimensions" },
    { kind: "prose", body: ["### Three important terms"] },
    {
      kind: "table",
      headers: ["Term", "Meaning"],
      rows: [
        ["Rank (ndim)", "Number of dimensions or axes"],
        ["Shape (shape)", "Size of each dimension"],
        ["Number of elements (numel)", "Total number of values"],
      ],
    },
    {
      kind: "prose",
      body: ["For example, a tensor with shape `(2, 3, 4)` has three dimensions and 24 elements."],
    },
    { kind: "visual", id: "tensor-shapes", caption: "Rank, shape and number of elements" },
    {
      kind: "prose",
      heading: "2. WHY: Why do Transformers need tensors?",
      body: [
        "Neural networks perform mathematical operations on numerical data, not raw text.",
        "Transformers use tensors to represent:",
      ],
    },
    {
      kind: "list",
      items: [
        "Input token IDs.",
        "Token embeddings.",
        "Trainable weights.",
        "Attention scores.",
        "Output predictions.",
      ],
    },
    {
      kind: "prose",
      body: [
        "Tensors also enable PyTorch to perform large numerical operations efficiently on CPUs and GPUs.",
        "Understanding tensor dimensions is essential for implementing and debugging Transformers.",
      ],
    },
    {
      kind: "prose",
      heading: "3. INTUITION: Avengers as tensors",
      body: ["Imagine that we represent each Avengers character with four numerical features."],
    },
    {
      kind: "table",
      caption: "Illustrative numerical values",
      headers: ["Character", "Strength", "Speed", "Intelligence", "Durability"],
      rows: [
        ["Thor", "95", "80", "70", "95"],
        ["Iron Man", "80", "85", "98", "75"],
        ["Hulk", "99", "60", "65", "99"],
      ],
    },
    {
      kind: "list",
      items: [
        "One character's features form a **vector** of shape `(4,)`.",
        "Three characters form a **matrix** of shape `(3, 4)`.",
        "Two groups of three characters form a **3D tensor** of shape `(2, 3, 4)`.",
      ],
    },
    { kind: "visual", id: "avengers-tensor", caption: "From one character to a 3D tensor" },
    {
      kind: "callout",
      tone: "info",
      title: "The key idea",
      body: "Transformers use a similar structure to represent groups of token vectors. However, the model learns its embedding features instead of using manually assigned attributes.",
    },
    {
      kind: "prose",
      heading: "4. HOW: Tensor dimensions in Transformers",
      body: [
        "A Transformer typically processes token representations using three dimensions: **(B, T, C)**.",
      ],
    },
    {
      kind: "table",
      headers: ["Dimension", "Meaning"],
      rows: [
        ["B: Batch size", "Number of input sequences"],
        ["T: Sequence length", "Number of token positions per sequence"],
        ["C: Embedding dimension", "Number of numerical features per token"],
      ],
    },
    {
      kind: "prose",
      body: [
        "Consider two input sequences with three tokens each. Each token has four numerical features. Move the sliders to change the dimensions.",
      ],
    },
    { kind: "visual", id: "tensor-explorer", caption: "Interactive Transformer tensor" },
    {
      kind: "prose",
      body: [
        "### Tensor shapes inside an LLM",
        "Assume a batch size of 2, a sequence length of 3, an embedding dimension of 4 and a vocabulary of 1,000 tokens.",
      ],
    },
    {
      kind: "table",
      headers: ["Processing stage", "Tensor shape"],
      rows: [
        ["Input token IDs", "(2, 3)"],
        ["Token embeddings", "(2, 3, 4)"],
        ["Transformer block output", "(2, 3, 4)"],
        ["Output logits", "(2, 3, 1000)"],
      ],
    },
    { kind: "visual", id: "llm-shapes", caption: "How the shape changes through an LLM" },
    {
      kind: "prose",
      body: [
        "**Logits** are the raw prediction scores for possible next tokens.",
        "Notice how the last dimension changes from the embedding dimension to the vocabulary size at the output layer.",
      ],
    },
    { kind: "prose", heading: "5. EXAMPLE: PyTorch", body: ["### A. Create tensors"] },
    {
      kind: "code",
      language: "python",
      caption: "Create tensors",
      code: "import torch\n\nscalar = torch.tensor(5)\nvector = torch.tensor([1, 2, 3])\nmatrix = torch.tensor([[1, 2, 3],\n                       [4, 5, 6]])\ntensor = torch.zeros(2, 3, 4)\n\nprint(scalar.shape)\nprint(vector.shape)\nprint(matrix.shape)\nprint(tensor.shape)",
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: "torch.Size([])\ntorch.Size([3])\ntorch.Size([2, 3])\ntorch.Size([2, 3, 4])",
    },
    { kind: "prose", body: ["### B. Inspect and access tensor dimensions"] },
    {
      kind: "code",
      language: "python",
      caption: "Inspect and access dimensions",
      code: "x = torch.randn(2, 3, 4)\n\nprint(x.ndim)\nprint(x.shape)\nprint(x.numel())\nprint(x[0].shape)\nprint(x[0, 1].shape)",
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: "3\ntorch.Size([2, 3, 4])\n24\ntorch.Size([3, 4])\ntorch.Size([4])",
    },
    {
      kind: "table",
      headers: ["Operation", "Function"],
      rows: [
        ["x.ndim", "Returns the number of dimensions"],
        ["x.shape", "Returns the size of each dimension"],
        ["x.numel()", "Returns the total number of elements"],
        ["x[0]", "Selects the first sequence"],
        ["x[0, 1]", "Selects the second token of the first sequence"],
      ],
    },
    {
      kind: "prose",
      body: [
        "PyTorch uses **zero-based indexing**.",
        "### C. Change tensor dimensions",
        "These operations are frequently used in Transformer implementations.",
      ],
    },
    {
      kind: "code",
      language: "python",
      caption: "Change tensor dimensions",
      code: "x = torch.randn(2, 3, 4)\n\nprint(x.reshape(6, 4).shape)\nprint(x.transpose(1, 2).shape)\nprint(x.unsqueeze(0).shape)\nprint(x.unsqueeze(0).squeeze(0).shape)",
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: "torch.Size([6, 4])\ntorch.Size([2, 4, 3])\ntorch.Size([1, 2, 3, 4])\ntorch.Size([2, 3, 4])",
    },
    {
      kind: "table",
      headers: ["Operation", "Function"],
      rows: [
        ["reshape()", "Changes the shape without changing the number of elements"],
        ["transpose()", "Exchanges two dimensions"],
        ["unsqueeze()", "Adds a dimension of size 1"],
        ["squeeze()", "Removes a dimension of size 1"],
      ],
    },
    {
      kind: "visual",
      id: "tensor-3d-ops",
      caption: "Changing the dimensions of a 3D tensor",
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Important",
      body: "Reshaping and transposing are different operations. Reshaping reorganizes the shape. Transposing exchanges axes.",
    },
    {
      kind: "prose",
      body: ["We will use these operations extensively when implementing multi-head attention."],
    },
    {
      kind: "prose",
      heading: "6. TRADE-OFFS: Size, performance and memory",
      body: ["Tensor dimensions affect model performance and memory consumption."],
    },
    {
      kind: "table",
      headers: ["Increase", "Benefit", "Limitation"],
      rows: [
        ["Batch size", "Can improve training throughput", "More memory consumption"],
        ["Sequence length", "More available context", "Higher attention cost"],
        [
          "Embedding dimension",
          "Greater representation capacity",
          "More computation and parameters",
        ],
      ],
    },
    {
      kind: "list",
      heading: "Common implementation errors",
      items: [
        "Incompatible tensor shapes.",
        "Incorrect dimension order.",
        "Unintended **broadcasting**, where PyTorch automatically expands compatible dimensions during an operation.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Debugging tip",
      body: "Always inspect tensor shapes when debugging a neural network.",
    },
    {
      kind: "takeaways",
      items: [
        "Scalars, vectors and matrices are special cases of **tensors**.",
        "**Rank** specifies the number of axes. **Shape** specifies their sizes.",
        "Transformers commonly use token representations with shape `(B, T, C)`.",
        "Reshaping and transposing perform different operations.",
        "Tensor dimensions must remain compatible during mathematical operations.",
        "**Core mental model**: A Transformer processes batches of sequences in which each token is represented by a numerical vector.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "pytorch-vectors-matrices-and-tensor-dimensions-q1",
          question: "x = torch.randn(2, 3, 4). What is x[0, 1].shape?",
          options: [
            "torch.Size([3, 4])",
            "torch.Size([4])",
            "torch.Size([2, 4])",
            "torch.Size([1])",
          ],
          correctIndex: 1,
          explanation:
            "x[0, 1] selects the second token of the first sequence, which leaves its 4 features.",
        },
        {
          id: "pytorch-vectors-matrices-and-tensor-dimensions-q2",
          question:
            "A batch holds 8 sequences of 16 tokens, and each token has 32 features. Which shape follows the (B, T, C) order?",
          options: ["(8, 16, 32)", "(16, 8, 32)", "(32, 16, 8)", "(8, 32, 16)"],
          correctIndex: 0,
          explanation:
            "B is the batch size (8), T is the sequence length (16) and C is the embedding dimension (32).",
        },
        {
          id: "pytorch-vectors-matrices-and-tensor-dimensions-q3",
          question:
            "x has shape (2, 3, 4). Which call produces shape (2, 4, 3) by exchanging two axes?",
          options: ["x.reshape(6, 4)", "x.unsqueeze(0)", "x.transpose(1, 2)", "x.squeeze(0)"],
          correctIndex: 2,
          explanation: "transpose(1, 2) exchanges the second and third dimensions.",
        },
        {
          id: "pytorch-vectors-matrices-and-tensor-dimensions-q4",
          question: "Why is reshape() not a replacement for transpose()?",
          options: [
            "reshape() changes the number of elements",
            "reshape() regroups values in their existing order, while transpose() exchanges axes",
            "transpose() only works on scalars",
            "They always give identical results",
          ],
          correctIndex: 1,
          explanation:
            "Both can produce the same shape, but the values end up in different positions.",
        },
      ],
    },
  ],
};

export const matrixMultiplicationAndSoftmax: TransformerLesson = {
  slug: "matrix-multiplication-dot-products-and-softmax",
  title: "Matrix Multiplication, Dot Products and Softmax",
  subtitle:
    "Understand the mathematical operations that Transformers use to transform vectors, calculate attention scores and produce probabilities.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: Dot product, matrix multiplication and softmax",
      body: ["Transformers rely on three mathematical operations."],
    },
    {
      kind: "table",
      headers: ["Operation", "Definition", "Purpose in Transformers"],
      rows: [
        [
          "Dot product",
          "Multiplies corresponding vector elements and adds the results.",
          "Calculates attention scores.",
        ],
        [
          "Matrix multiplication",
          "Calculates dot products between rows and columns.",
          "Transforms token representations.",
        ],
        [
          "Softmax",
          "Converts numerical scores into a probability distribution.",
          "Calculates attention weights and token probabilities.",
        ],
      ],
    },
    {
      kind: "prose",
      heading: "2. WHY: Why are these operations necessary?",
      body: ["A Transformer must perform three fundamental operations:"],
    },
    {
      kind: "list",
      items: [
        "Transform numerical token representations into new representations.",
        "Calculate how relevant one token is to another.",
        "Convert relevance or prediction scores into normalized weights.",
      ],
    },
    {
      kind: "prose",
      body: [
        "**Matrix multiplication**, **dot products** and **softmax** provide the mathematical foundation for these operations.",
      ],
    },
    {
      kind: "prose",
      heading: "3. INTUITION: Which words matter to hammer?",
      body: [
        "Consider the sentence:",
        "**Thor lifted his hammer.**",
        "Suppose the model processes the token **hammer**.",
      ],
    },
    {
      kind: "list",
      items: [
        "**Matrix multiplication**: Transforms token embeddings into representations suitable for attention.",
        '**Dot product**: Calculates how relevant other token representations are to "hammer."',
        "**Softmax**: Converts these relevance scores into attention weights.",
      ],
    },
    {
      kind: "visual",
      id: "attention-scores",
      caption: "From relevance scores to attention weights",
    },
    {
      kind: "prose",
      heading: "4. HOW: Internal working",
      body: ["### A. Dot product", "Consider two vectors:"],
    },
    {
      kind: "code",
      language: "math",
      caption: "Two vectors",
      code: "a = [1, 2, 3]\nb = [4, 5, 6]",
    },
    { kind: "prose", body: ["Calculate the dot product in two steps:"] },
    { kind: "list", items: ["Multiply corresponding elements.", "Add the results."] },
    { kind: "visual", id: "dot-product", caption: "Multiply, then add" },
    { kind: "prose", body: ["General formula:"] },
    {
      kind: "code",
      language: "math",
      caption: "Dot product",
      code: "          n\na · b  =  Σ  aᵢ bᵢ\n         i=1",
    },
    {
      kind: "prose",
      body: [
        "Input shape: `(3,)` and `(3,)`",
        "Output shape: `()`, a scalar.",
        "In attention, the dot product calculates a **compatibility score** between Query and Key vectors.",
        "A larger dot product can indicate stronger alignment. However, the result also depends on the magnitudes of the vectors.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### B. Matrix multiplication",
        "Matrix multiplication performs multiple dot products in one operation.",
        "Consider:",
      ],
    },
    {
      kind: "code",
      language: "math",
      caption: "Two matrices",
      code: "A = | 1  2 |      B = | 5  6 |\n    | 3  4 |          | 7  8 |",
    },
    { kind: "prose", body: ["Multiply each row of `A` by each column of `B`."] },
    { kind: "visual", id: "matrix-multiply", caption: "Interactive matrix multiplication" },
    {
      kind: "prose",
      body: ["### Matrix multiplication dimension rule", "The **inner dimensions** must match."],
    },
    {
      kind: "code",
      language: "math",
      caption: "Dimension rule",
      code: "(m, [n]) × ([n], p)  =  (m, p)",
    },
    {
      kind: "table",
      headers: ["Matrix A", "Matrix B", "Result"],
      rows: [
        ["(2, 3)", "(3, 4)", "(2, 4)"],
        ["(4, 8)", "(8, 16)", "(4, 16)"],
        ["(2, 3)", "(4, 5)", "Invalid"],
      ],
    },
    {
      kind: "prose",
      body: [
        "### Transformer example",
        "Suppose we have three tokens. Each token contains four embedding features. We want to transform each token into six features.",
      ],
    },
    {
      kind: "code",
      language: "math",
      caption: "Projection",
      code: "  X     ×    W     =    Y\n(3, 4)     (4, 6)     (3, 6)",
    },
    { kind: "visual", id: "projection-shapes", caption: "Changing four features into six" },
    {
      kind: "prose",
      body: [
        "Matrix multiplication changes the representation from four to six features per token.",
      ],
    },
    {
      kind: "prose",
      body: [
        "### C. Softmax",
        "**Softmax** converts raw numerical scores into normalized probabilities.",
        "It has three properties:",
      ],
    },
    {
      kind: "list",
      items: [
        "Each probability is between 0 and 1.",
        "All probabilities sum to 1.",
        "Higher scores receive higher probabilities.",
      ],
    },
    { kind: "prose", body: ["The formula is:"] },
    {
      kind: "code",
      language: "math",
      caption: "Softmax",
      code: "                  exp(zᵢ)\nsoftmax(zᵢ)  =  ───────────\n                 Σⱼ exp(zⱼ)",
    },
    {
      kind: "prose",
      body: [
        "Consider these raw scores: `z = [1, 2, 3]`",
        "**Step 1**: Calculate exponential values.",
      ],
    },
    {
      kind: "code",
      language: "math",
      caption: "Step 1",
      code: "[e¹, e², e³]  =  [2.718, 7.389, 20.086]",
    },
    { kind: "prose", body: ["**Step 2**: Calculate their sum."] },
    {
      kind: "code",
      language: "math",
      caption: "Step 2",
      code: "2.718 + 7.389 + 20.086  =  30.193",
    },
    { kind: "prose", body: ["**Step 3**: Divide each value by the sum."] },
    { kind: "code", language: "math", caption: "Step 3", code: "[0.0900, 0.2447, 0.6652]" },
    { kind: "visual", id: "softmax-calculator", caption: "Interactive softmax calculator" },
    {
      kind: "prose",
      heading: "5. EXAMPLE: PyTorch",
      body: ["### A. Dot product and matrix multiplication"],
    },
    {
      kind: "code",
      language: "python",
      caption: "Dot product and matrix multiplication",
      code: "import torch\n\n# Dot product\na = torch.tensor([1, 2, 3])\nb = torch.tensor([4, 5, 6])\nprint(torch.dot(a, b))\n\n# Matrix multiplication\nA = torch.tensor([[1, 2],\n                  [3, 4]])\nB = torch.tensor([[5, 6],\n                  [7, 8]])\nprint(A @ B)  # alternative: print(A.matmul(B))",
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: "tensor(32)\n\ntensor([[19, 22],\n        [43, 50]])",
    },
    {
      kind: "prose",
      body: [
        "### B. Element-wise vs. matrix multiplication",
        "These operations are not interchangeable.",
      ],
    },
    {
      kind: "code",
      language: "python",
      caption: "Element-wise and matrix multiplication",
      code: "print(A * B)  # Element-wise multiplication\nprint(A @ B)  # Matrix multiplication",
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: "tensor([[ 5, 12],\n        [21, 32]])\ntensor([[19, 22],\n        [43, 50]])",
    },
    {
      kind: "table",
      headers: ["", "Element-wise (*)", "Matrix multiplication (@)"],
      rows: [
        ["Result", "[[5, 12], [21, 32]]", "[[19, 22], [43, 50]]"],
        ["Calculation", "Multiplies corresponding elements", "Calculates row-column dot products"],
      ],
    },
    { kind: "prose", body: ["### C. Softmax"] },
    {
      kind: "code",
      language: "python",
      caption: "Softmax",
      code: "scores = torch.tensor([1.0, 2.0, 3.0])\nprobabilities = torch.softmax(scores, dim=-1)\nprint(probabilities)\nprint(probabilities.sum())",
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: "tensor([0.0900, 0.2447, 0.6652])\ntensor(1.)",
    },
    {
      kind: "prose",
      body: [
        "The `dim=-1` argument applies softmax along the **last dimension**.",
        "This becomes important when processing multiple tokens.",
      ],
    },
    {
      kind: "code",
      language: "python",
      caption: "Softmax across rows",
      code: "scores = torch.tensor([\n    [1.0, 2.0, 3.0],\n    [3.0, 2.0, 1.0]\n])\nweights = torch.softmax(scores, dim=-1)\nprint(weights)\nprint(weights.sum(dim=-1))",
    },
    {
      kind: "code",
      language: "text",
      caption: "Output",
      code: "tensor([[0.0900, 0.2447, 0.6652],\n        [0.6652, 0.2447, 0.0900]])\n\ntensor([1., 1.])",
    },
    { kind: "prose", body: ["Each row has its own probability distribution."] },
    {
      kind: "table",
      headers: ["Operation", "Limitation or common error"],
      rows: [
        ["Dot product", "Large vector magnitudes can produce excessively large scores."],
        ["Matrix multiplication", "Incompatible inner dimensions cause runtime errors."],
        ["Softmax", "An incorrect dimension produces incorrect normalization."],
        [
          "Softmax",
          "Direct exponential calculations with large values can cause numerical overflow.",
        ],
      ],
    },
    {
      kind: "prose",
      body: [
        "For **numerical stability**, softmax implementations can subtract the largest score before calculating exponentials. This does not change the resulting probabilities.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Production code",
      body: "Use `torch.softmax()` instead of manually implementing exponential calculations in production code.",
    },
    {
      kind: "prose",
      heading: "7. PUTTING IT TOGETHER: The math behind attention",
      body: [
        "Together, these operations form the mathematical foundation of Transformer attention.",
      ],
    },
    {
      kind: "visual",
      id: "attention-math-flow",
      caption: "From token representations to combined Value vectors",
    },
    {
      kind: "takeaways",
      items: [
        "**Dot product** (`torch.dot(a, b)`): Scalar similarity or compatibility score.",
        "**Element-wise multiplication** (`A * B`): Corresponding element products.",
        "**Matrix multiplication** (`A @ B`): Transformed numerical representations.",
        "**Softmax** (`torch.softmax(x, dim=-1)`): Normalized probabilities.",
        "**Core mental model**: Matrix multiplication transforms representations. Dot products calculate relevance scores. Softmax converts those scores into normalized weights.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "matrix-multiplication-dot-products-and-softmax-q1",
          question: "A has shape (5, 3) and B has shape (3, 7). What is the shape of A @ B?",
          options: ["(3, 3)", "(5, 7)", "(7, 5)", "Invalid"],
          correctIndex: 1,
          explanation:
            "The inner dimensions (3 and 3) match, and the result takes the outer dimensions: (5, 7).",
        },
        {
          id: "matrix-multiplication-dot-products-and-softmax-q2",
          question:
            "scores has shape (2, 3), with one row of scores per token. Which call gives each row its own probability distribution?",
          options: [
            "torch.softmax(scores, dim=0)",
            "torch.softmax(scores, dim=-1)",
            "torch.dot(scores, scores)",
            "scores / 100",
          ],
          correctIndex: 1,
          explanation: "dim=-1 applies softmax along the last dimension, so each row sums to 1.",
        },
        {
          id: "matrix-multiplication-dot-products-and-softmax-q3",
          question:
            "a = torch.tensor([2, 0, 1]) and b = torch.tensor([1, 3, 4]). What does torch.dot(a, b) return?",
          options: ["tensor([2, 0, 4])", "tensor(6)", "tensor(11)", "tensor(24)"],
          correctIndex: 1,
          explanation: "2×1 + 0×3 + 1×4 = 6.",
        },
        {
          id: "matrix-multiplication-dot-products-and-softmax-q4",
          question:
            "A = [[1, 2], [3, 4]] and B = [[5, 6], [7, 8]] are tensors. What does A * B calculate?",
          options: [
            "The matrix product [[19, 22], [43, 50]]",
            "The element-wise products [[5, 12], [21, 32]]",
            "A single scalar",
            "A runtime error",
          ],
          correctIndex: 1,
          explanation:
            "* multiplies corresponding elements. Use @ or matmul() for matrix multiplication.",
        },
      ],
    },
  ],
};

export const neuralNetworksAndTraining: TransformerLesson = {
  slug: "neural-networks-autograd-and-model-training",
  title: "Neural Networks, Autograd and Model Training",
  subtitle:
    "Understand how neural networks make predictions, calculate gradients and update their parameters during training.",
  sections: [
    {
      kind: "prose",
      heading: "1. WHAT: Neural networks and their parts",
      body: [
        "A **neural network** is a computational model that uses connected layers of mathematical operations to learn patterns from data.",
      ],
    },
    {
      kind: "table",
      headers: ["Component", "Function"],
      rows: [
        ["Weights", "Control how input features affect predictions."],
        ["Bias", "Adds an adjustable value to a layer's output."],
        ["Activation function", "Introduces nonlinearity into the network."],
        ["Loss function", "Measures prediction error."],
        ["Gradient", "Indicates how a change in a parameter affects the loss."],
        ["Optimizer", "Updates parameters to reduce the loss."],
        ["Autograd", "Automatically calculates gradients in PyTorch."],
      ],
    },
    { kind: "prose", body: ["**Weights** and **biases** are trainable parameters."] },
    {
      kind: "prose",
      heading: "2. WHY: Why do neural networks exist?",
      body: [
        "Traditional programming requires developers to specify rules explicitly.",
        "Neural networks learn patterns from training examples instead.",
        "For example, it is difficult to manually define all the rules necessary to predict the next token in a sentence.",
        "A neural network learns numerical parameters that help it make these predictions.",
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "The connection to Transformers",
      body: "A Transformer is a specialized neural network architecture. It uses the same fundamental training principles.",
    },
    {
      kind: "prose",
      heading: "3. INTUITION: Tony Stark's suit",
      body: [
        "Imagine Tony Stark trains an AI system to predict the energy consumption of his suit.",
        "Initially, the predictions are inaccurate.",
        "The system performs four operations:",
      ],
    },
    {
      kind: "list",
      items: [
        "Makes a prediction.",
        "Measures the prediction error.",
        "Identifies how its parameters contribute to the error.",
        "Adjusts its parameters.",
      ],
    },
    {
      kind: "prose",
      body: [
        "After many training iterations, the predictions can become more accurate.",
        "This is the fundamental neural network learning process.",
      ],
    },
    {
      kind: "prose",
      heading: "4. HOW: Internal working",
      body: [
        "### A. Neural network architecture",
        "A simple neural network contains an input, one or more hidden layers and an output layer.",
      ],
    },
    { kind: "visual", id: "network-architecture", caption: "Fully connected neural network" },
    {
      kind: "prose",
      body: [
        "A network can stack several hidden layers. This is called a **multilayer perceptron**.",
      ],
    },
    {
      kind: "visual",
      id: "deep-network",
      caption: "A multilayer perceptron with two hidden layers",
    },
    { kind: "prose", body: ["A linear layer performs the following calculation:"] },
    { kind: "code", language: "math", caption: "Linear layer", code: "z = x Wᵀ + b" },
    {
      kind: "prose",
      body: [
        "An **activation function** then transforms the result. For example, `ReLU` replaces negative values with zero.",
      ],
    },
    { kind: "code", language: "math", caption: "ReLU", code: "ReLU(z) = max(0, z)" },
    {
      kind: "prose",
      body: [
        "Without nonlinear activation functions, stacked linear layers would behave like a single linear transformation.",
      ],
    },
    { kind: "prose", body: ["### B. The training cycle"] },
    { kind: "visual", id: "training-cycle", caption: "Forward, loss, backward, update" },
    {
      kind: "list",
      items: [
        "**Forward propagation**: Passes data through the network to calculate predictions.",
        "**Backpropagation**: Uses the chain rule to calculate gradients from the loss.",
        "**Gradient descent**: Uses gradients to update the parameters.",
      ],
    },
    {
      kind: "prose",
      body: ["### C. Understand gradients manually", "Consider a model with one trainable weight:"],
    },
    { kind: "code", language: "math", caption: "Model", code: "ŷ = w x" },
    { kind: "prose", body: ["Assume:"] },
    {
      kind: "table",
      headers: ["Variable", "Value"],
      rows: [
        ["Input x", "2"],
        ["Weight w", "3"],
        ["Expected output y", "10"],
        ["Learning rate η", "0.1"],
      ],
    },
    { kind: "prose", body: ["**Step 1: Forward pass**"] },
    { kind: "code", language: "math", caption: "Forward pass", code: "ŷ = 3 × 2 = 6" },
    { kind: "prose", body: ["**Step 2: Calculate squared error**"] },
    { kind: "code", language: "math", caption: "Squared error", code: "L = (6 − 10)² = 16" },
    { kind: "prose", body: ["**Step 3: Calculate the gradient**"] },
    { kind: "code", language: "math", caption: "Gradient", code: "∂L/∂w = 2(wx − y)x = −16" },
    {
      kind: "prose",
      body: [
        "The negative gradient indicates that increasing the weight locally reduces the loss.",
        "**Step 4: Update the weight**",
      ],
    },
    {
      kind: "code",
      language: "math",
      caption: "Weight update",
      code: "w_new = w − η ∂L/∂w\nw_new = 3 − 0.1(−16) = 4.6",
    },
    {
      kind: "prose",
      body: ["The new prediction is **9.2**. The loss decreases from **16** to **0.64**."],
    },
    { kind: "visual", id: "gradient-descent", caption: "Interactive gradient descent" },
    {
      kind: "prose",
      body: [
        "### D. Autograd in PyTorch",
        "PyTorch automatically tracks mathematical operations in a **computational graph** when gradient tracking is enabled.",
        "The graph below shows a forward pass with one input, a weight, a bias and an activation function.",
      ],
    },
    { kind: "visual", id: "forward-graph", caption: "Forward pass as a computation graph" },
    {
      kind: "prose",
      body: ["Backpropagation applies the chain rule to the same graph, from right to left."],
    },
    { kind: "visual", id: "backward-graph", caption: "Backward pass and the chain rule" },
    { kind: "prose", body: ["In code, using the one-weight model from section C:"] },
    {
      kind: "code",
      language: "python",
      caption: "Autograd",
      code: "import torch\n\nw = torch.tensor(3.0, requires_grad=True)\nx = torch.tensor(2.0)\ny = torch.tensor(10.0)\n\nprediction = w * x\nloss = (prediction - y) ** 2\nloss.backward()\n\nprint(prediction.item())\nprint(loss.item())\nprint(w.grad.item())",
    },
    { kind: "code", language: "text", caption: "Output", code: "6.0\n16.0\n-16.0" },
    {
      kind: "table",
      headers: ["Operation", "Function"],
      rows: [
        ["requires_grad=True", "Enables gradient tracking for a tensor."],
        ["loss.backward()", "Calculates gradients through backpropagation."],
        ["w.grad", "Stores the calculated gradient."],
        ["torch.no_grad()", "Disables gradient tracking within a code block."],
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "Who does what",
      body: "Autograd calculates the gradients. The optimizer uses those gradients to update the parameters.",
    },
    {
      kind: "prose",
      heading: "5. EXAMPLE: Train a neural network in PyTorch",
      body: [
        "We will build a simple binary classification model. It learns to classify inputs into two categories.",
        "### A. Prepare the dataset and model",
      ],
    },
    {
      kind: "code",
      language: "python",
      caption: "Dataset and model",
      code: "import torch\nimport torch.nn as nn\nfrom torch.utils.data import TensorDataset, DataLoader\n\ntorch.manual_seed(42)\n\n# Training data\nX = torch.tensor([\n    [0.0, 0.0],\n    [0.0, 1.0],\n    [1.0, 0.0],\n    [1.0, 1.0]\n])\n\ny = torch.tensor([0, 1, 1, 1])\n\ndataset = TensorDataset(X, y)\n\nloader = DataLoader(\n    dataset,\n    batch_size=2,\n    shuffle=True\n)\n\n# Neural network\nmodel = nn.Sequential(\n    nn.Linear(2, 4),\n    nn.ReLU(),\n    nn.Linear(4, 2)\n)\n\ncriterion = nn.CrossEntropyLoss()\noptimizer = torch.optim.SGD(\n    model.parameters(),\n    lr=0.1\n)",
    },
    { kind: "visual", id: "data-loader", caption: "From dataset to batches" },
    {
      kind: "prose",
      body: [
        "By default (`num_workers=0`), the data loader prepares each batch only when the training loop asks for it. With worker processes, it can prepare the next batches in the background.",
      ],
    },
    { kind: "visual", id: "data-workers", caption: "Loading data with and without workers" },
    { kind: "prose", body: ["The architecture contains:"] },
    {
      kind: "table",
      headers: ["Layer", "Input features", "Output features"],
      rows: [
        ["Linear", "2", "4"],
        ["ReLU", "4", "4"],
        ["Linear", "4", "2"],
      ],
    },
    {
      kind: "prose",
      body: [
        "The final layer produces two **logits**, one for each class.",
        "### B. Training loop",
      ],
    },
    {
      kind: "code",
      language: "python",
      caption: "Training loop",
      code: "model.train()\n\nfor epoch in range(100):\n    for inputs, targets in loader:\n        optimizer.zero_grad()\n        logits = model(inputs)\n        loss = criterion(logits, targets)\n        loss.backward()\n        optimizer.step()",
    },
    {
      kind: "prose",
      body: ["These five operations form the foundation of a PyTorch training loop."],
    },
    {
      kind: "table",
      headers: ["Operation", "Purpose"],
      rows: [
        ["optimizer.zero_grad()", "Clears previously accumulated gradients."],
        ["model(inputs)", "Performs the forward pass."],
        ["criterion(logits, targets)", "Calculates the loss."],
        ["loss.backward()", "Calculates gradients."],
        ["optimizer.step()", "Updates the parameters."],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Important",
      body: "`CrossEntropyLoss` expects raw logits. Do not apply softmax before passing the logits to this loss function.",
    },
    { kind: "prose", body: ["### C. Evaluate the model"] },
    {
      kind: "code",
      language: "python",
      caption: "Evaluation",
      code: 'model.eval()\n\nwith torch.no_grad():\n    logits = model(X)\n    predictions = logits.argmax(dim=-1)\n    accuracy = (\n        predictions == y\n    ).float().mean()\n\nprint("Predictions:", predictions)\nprint("Training accuracy:", accuracy.item())',
    },
    {
      kind: "prose",
      body: [
        "`argmax()` selects the class with the highest prediction score.",
        "This example measures accuracy on the training data. In a real project, use separate validation and test datasets to measure generalization.",
        "### Important PyTorch training terms",
      ],
    },
    {
      kind: "table",
      headers: ["Term", "Meaning"],
      rows: [
        ["Dataset", "Collection of training examples."],
        ["DataLoader", "Supplies examples to the model in batches."],
        ["Batch", "Group of examples processed together."],
        ["Epoch", "One complete pass through the training dataset."],
        ["Training step", "One parameter update in this training loop."],
        ["Learning rate", "Controls the size of parameter updates."],
      ],
    },
    {
      kind: "prose",
      body: [
        "With four training examples, a batch size of two and 100 epochs, our model performs **200 parameter updates**.",
      ],
    },
    { kind: "prose", heading: "6. TRADE-OFFS AND COMMON ERRORS", body: [] },
    {
      kind: "table",
      headers: ["Problem", "Consequence"],
      rows: [
        ["Learning rate too high", "Training can become unstable."],
        ["Learning rate too low", "Training can progress slowly."],
        ["Failure to clear gradients", "Gradients accumulate unintentionally."],
        ["Insufficient model capacity", "Underfitting."],
        ["Excessive fitting to training data", "Poor generalization to unseen data."],
        ["Gradient tracking during inference", "Unnecessary memory consumption."],
      ],
    },
    { kind: "prose", body: ["Also understand the distinction between these operations:"] },
    {
      kind: "table",
      headers: ["Operation", "Purpose"],
      rows: [
        ["model.train()", "Enables training behavior in applicable layers."],
        ["model.eval()", "Enables evaluation behavior in applicable layers."],
        ["torch.no_grad()", "Disables gradient tracking."],
      ],
    },
    {
      kind: "callout",
      tone: "warn",
      title: "Common confusion",
      body: "`model.eval()` does not automatically disable gradient calculations.",
    },
    {
      kind: "takeaways",
      items: [
        "Neural networks learn through adjustable **weights** and **biases**.",
        "**Activation functions** enable nonlinear transformations.",
        "**Loss functions** measure prediction error.",
        "**Autograd** calculates gradients automatically.",
        "**Optimizers** update trainable parameters.",
        "**Data loaders** supply training examples in batches.",
        "**Core mental model**: A neural network makes predictions, measures errors, calculates gradients and updates its parameters to reduce future errors.",
      ],
    },
    {
      kind: "quiz",
      questions: [
        {
          id: "neural-networks-autograd-and-model-training-q1",
          question:
            "A dataset has 8 examples, the batch size is 2 and training runs for 10 epochs. How many parameter updates happen in the lesson's training loop?",
          options: ["10", "20", "40", "80"],
          correctIndex: 2,
          explanation:
            "Each epoch has 8 / 2 = 4 batches, and each batch gives one update: 4 × 10 = 40.",
        },
        {
          id: "neural-networks-autograd-and-model-training-q2",
          question: "Which order is correct for one training step?",
          options: [
            "backward, forward, step, loss",
            "zero_grad, forward, loss, backward, step",
            "forward, step, loss, backward, zero_grad",
            "loss, forward, backward, step",
          ],
          correctIndex: 1,
          explanation:
            "Clear old gradients, predict, measure the error, calculate gradients, then update.",
        },
        {
          id: "neural-networks-autograd-and-model-training-q3",
          question: "What should you pass to nn.CrossEntropyLoss as predictions?",
          options: [
            "The raw logits",
            "Softmax probabilities",
            "The argmax class numbers",
            "The model weights",
          ],
          correctIndex: 0,
          explanation: "CrossEntropyLoss expects raw logits and handles the normalization itself.",
        },
        {
          id: "neural-networks-autograd-and-model-training-q4",
          question:
            "You call model.eval() before inference. What still needs to be done to stop gradient tracking?",
          options: [
            "Nothing, eval() already does it",
            "Run the code inside torch.no_grad()",
            "Call optimizer.step()",
            "Call model.train()",
          ],
          correctIndex: 1,
          explanation: "eval() changes layer behavior. torch.no_grad() disables gradient tracking.",
        },
      ],
    },
  ],
};

export const foundationsFinalQuiz: TransformerLesson = {
  slug: "foundations-and-prerequisites-final-quiz",
  title: "Foundations and Prerequisites: Final Quiz",
  subtitle:
    "Test your knowledge of LLMs, tensors, matrix operations, softmax and training a neural network.",
  sections: [{ kind: "assessment", assessmentId: "foundations" }],
};

export const foundationsCheatsheet: TransformerLesson = {
  slug: "foundations-and-prerequisites-cheatsheet",
  title: "Foundations and Prerequisites: Cheatsheet",
  subtitle: "Quick reference for GPT shapes, PyTorch operations, and training and inference.",
  sections: [
    { kind: "cheatsheet", cheatsheetId: "foundations" },
    {
      kind: "takeaways",
      items: [
        "**Shape errors:** Track what each axis means. Use `transpose` to swap axes and check the inner dimensions before `@`.",
        "**Classification loss:** Pass raw logits to `CrossEntropyLoss`. For GPT logits shaped `(B, T, V)`, flatten to `(B * T, V)` and flatten token-ID targets to `(B * T,)`.",
      ],
    },
  ],
};

/**
 * Lesson content for the Transformers track, keyed by module slug.
 * A lesson with no entry here renders the global "Lesson Content Coming Soon" state.
 */
export const TRANSFORMER_TOPICS: Record<string, { lessons: TransformerLesson[] }> = {
  foundations: {
    lessons: [
      whatIsATransformer,
      sequenceDataAndNextToken,
      limitationsOfRnnsAndLstms,
      llmApplicationsAndLifecycle,
      pytorchAndTensorDimensions,
      matrixMultiplicationAndSoftmax,
      neuralNetworksAndTraining,
      foundationsFinalQuiz,
      foundationsCheatsheet,
    ],
  },
};
