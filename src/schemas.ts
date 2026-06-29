import { z } from 'zod';

const webFormatDataSchema = z.object({
    spelling: z.string().describe("Spelling of the word"),
    pronunciation: z.string().optional().describe("Pronunciation of the word"),
    tags: z.array(z.string()).optional().describe("Tags associated with the word"),
    definitions: z.array(
        z.object({
            partsOfSpeech: z.array(z.string()).describe("Parts of speech for the definition"),
            translation: z.string().describe("Definition of the word in the target language"),
            hidden: z.boolean().describe("When true, the definition is hidden on the word card while still available for search")
        })
    ).optional().describe("Definitions of the word"),
    notes: z.array(
        z.object({
            title: z.string().describe("Title of the note"),
            text: z.string().describe("Text of the note"),
            hidden: z.boolean().describe("When true, the note is hidden on the word card while available for search")
        })
    ).optional().describe("Notes associated with the word"),
    phrases: z.array(
        z.object({
            categories: z.array(z.string()).describe("Categories associated with the phrase, e.g., idiom, proverb, etc."),
            phrase: z.string().describe("Translation of the phrase in the target language"),
            translation: z.string().describe("Definition of the phrase in the target language"),
            explanation: z.string().describe("Explanation of the phrase"),
        })
    ).optional().describe("Set phrases and expressions associated with the word"),
    wordForms: z.array(
        z.object({
            category: z.string().describe("Category of the word form, e.g., plural, past tense, etc."),
            spelling: z.string().describe("Spelling of the word form"),
            pronunciation: z.string().describe("Pronunciation of the word form"),
        })
    ).optional().describe("Word forms associated with the word"),
    relatedWords: z.array(
        z.object({
            categories: z.array(z.string()).describe("Category of the related word, e.g., synonym, antonym, etc."),
            wordNumber: z.number().describe("Word number of the related word. The corresponding word must exist in the same dictionary"),
            spelling: z.string().describe("Spelling of the related word. Must be the same as the spelling of the word with the given word number"),
        })
    ).optional().describe("Related words associated with the word")
});

export const webFormatDataInputSchema = webFormatDataSchema;
export const webFormatDataOutputSchema = webFormatDataSchema.extend(
    {
        wordNumber: z.number().describe("The sequential number of the word"),
        numberOfExamples: z.number().describe("The number of example sentences that use the word. To get the example sentences, use the tool get_example_sentences.")
    }
);

export const exampleSentenceSchema = z.object({
    sentence: z.string().describe("Example sentence"),
    translation: z.string().describe("Translation of the example sentence"),
    explanation: z.string().describe("Explanation of the sentence"),
    tags: z.array(z.string()).describe("Tags associated with the sentence"),
    words: z.array(z.number()).describe("Words in the sentence, represented by word number")
})

export const queryParametersSchema = z.object({
    searchString: z.string(),
    searchScope: z.enum(["spelling", "definition", "spelling-and-definition", "tag", "note", "word-form", "related-word", "full-entry"]).default("spelling-and-definition"),
    matchType: z.enum(["exact", "prefix", "suffix", "partial", "regex"]).default("prefix"),
    orderBy: z.enum(["unicode", "updatedDate", "createdDate"]).default("unicode"),
    orderDirection: z.enum(["ascending", "descending"]).default("ascending"),
    ignoreCase: z.boolean().default(false),
    skip: z.number().min(0).default(0),
    limit: z.number().min(1).max(100).default(100),
})