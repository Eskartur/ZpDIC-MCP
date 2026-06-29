import dotenv from "dotenv";

dotenv.config({ quiet: true });

const ZPDIC_API_KEY = process.env.ZPDIC_API_KEY;

type ObjectId = string;
interface LinkedWord {
    number: number;
};

interface ApiResponse<T> {
    error?: string;
    message?: string;
    data?: T;
}

interface EditableWord {
    spelling: string;
    pronunciation?: string;
    tags?: string[];
    sections?: Section[];
}

interface Word extends EditableWord {
    id: ObjectId;
    number: number;
}

interface WordWithExamples extends Word {
    examples: Example[];
}

interface WordSearchResult {
    words: WordWithExamples[];
    total: number;
}

interface Section {
    equivalents?: Equivalent[];
    informations?: Information[];
    phrases?: Phrase[];
    variations?: Variation[];
    relations?: Relation[];
}

interface Equivalent {
    titles?: string[];
    terms?: string[];
    termString?: string;
    ignoredPattern?: string;
    hidden?: boolean;
}

interface Information {
    title?: string;
    text?: string;
    hidden?: boolean;
}

interface Phrase {
    titles?: string[];
    expression?: string;
    terms?: string[];
    termString?: string;
    ignoredPattern?: string;
    text?: string;
    hidden?: boolean;
}

interface Variation {
    title?: string;
    spelling?: string;
    pronunciation?: string;
}

interface Relation {
    titles?: string[];
    number?: number;
    spelling?: string;
}

interface Example {
    id: ObjectId;
    number: number;
    sentence: string;
    translation: string;
    supplement: string;
    tags: string[];
    words: LinkedWord[];
    offer: LinkedExampleOffer | null;
}

interface LinkedExampleOffer {
    catalog: string;
    number: number;
}

interface QueryParameters {
    text: string;
    mode?: "spelling" | "term" | "both" | "tag" | "information" | "variation" | "relation" | "content";
    type?: "exact" | "prefix" | "suffix" | "part" | "regular";
    orderMode?: "unicode" | "updatedDate" | "createdDate";
    orderDirection?: "ascending" | "descending";
    ignoreCase?: boolean;
    skip?: number;
    limit?: number;
}

export async function getWordByWordNumber(identifier: string, wordNumber: number, isRetry: boolean = false): Promise<ApiResponse<WordWithExamples>> {
    const response = await fetch(`https://zpdic.ziphil.com/api/v1/dictionary/${identifier}/word/${wordNumber}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': ZPDIC_API_KEY || '',
        }
    });
    const status = response.status;
    const responseJson = await response.json();
    if (status !== 200) {
        if (status === 429 && !isRetry) {
            const retryAfterSeconds = Number(response.headers.get("retry-after"));
            console.error(`rate limit exceeded, retrying after ${retryAfterSeconds} seconds`);
            await new Promise(r => setTimeout(r, 1000 * retryAfterSeconds));
            return await getWordByWordNumber(identifier, wordNumber, true);
        }
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    } else {
        return { error: undefined, message: undefined, data: responseJson.word as WordWithExamples };
    }
}

function normalizeQueryParameters(queryParameters: QueryParameters): QueryParameters {
    const normalized: QueryParameters = { ...queryParameters };
    if (normalized.mode === undefined) {
        normalized.mode = "both";
    }
    if (normalized.type === undefined) {
        normalized.type = "prefix";
    }
    if (normalized.orderMode === undefined) {
        normalized.orderMode = "unicode";
    }
    if (normalized.orderDirection === undefined) {
        normalized.orderDirection = "ascending";
    }
    if (normalized.ignoreCase === undefined) {
        normalized.ignoreCase = false;
    }
    if (normalized.skip === undefined || normalized.skip < 0) {
        normalized.skip = 0;
    }
    if (normalized.limit === undefined || normalized.limit <= 0 || normalized.limit > 100) {
        normalized.limit = 100;
    }
    return normalized;
}

export function convertQueryParameters( // MCP semantics to ZpDic API names
    {
        searchString, searchScope, matchType, orderBy, orderDirection, ignoreCase, skip, limit
    }: {
        searchString: string;
        searchScope?: "spelling" | "definition" | "spelling-and-definition" | "tag" | "note" | "word-form" | "related-word" | "full-entry";
        matchType?: "exact" | "prefix" | "suffix" | "partial" | "regex";
        orderBy?: "unicode" | "updatedDate" | "createdDate";
        orderDirection?: "ascending" | "descending";
        ignoreCase?: boolean;
        skip?: number;
        limit?: number;
    }
): QueryParameters {
    return {
        text: searchString,
        mode: {
            "spelling": "spelling",
            "definition": "term",
            "spelling-and-definition": "both",
            "tag": "tag",
            "note": "information",
            "word-form": "variation",
            "related-word": "relation",
            "full-entry": "content"
        }[searchScope || "spelling-and-definition"],
        type: {
            "exact": "exact",
            "prefix": "prefix",
            "suffix": "suffix",
            "partial": "part",
            "regex": "regular"
        }[matchType || "prefix"],
        orderMode: orderBy || "unicode",
        orderDirection: orderDirection || "ascending",
        ignoreCase: ignoreCase || false,
        skip: skip || 0,
        limit: limit || 100
    } as QueryParameters;
}


export async function searchWords(identifier: string, queryParameters: QueryParameters, isRetry: boolean = false): Promise<ApiResponse<WordSearchResult>> {
    const queryString = new URLSearchParams(normalizeQueryParameters(queryParameters) as any).toString();
    const response = await fetch(`https://zpdic.ziphil.com/api/v1/dictionary/${identifier}/words?${queryString}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': ZPDIC_API_KEY || '',
        },
    });
    const status = response.status;
    const responseJson = await response.json();
    console.error(responseJson);
    if (status !== 200) {
        if (status === 429 && !isRetry) {
            const retryAfterSeconds = Number(response.headers.get("retry-after"));
            console.error(`rate limit exceeded, retrying after ${retryAfterSeconds} seconds`);
            await new Promise(r => setTimeout(r, 1000 * retryAfterSeconds));
            return await searchWords(identifier, queryParameters, true);
        }
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    } else {
        return { error: undefined, message: undefined, data: responseJson as WordSearchResult };
    }
}

export async function createNewWord(identifier: string, wordData: EditableWord, isRetry: boolean = false): Promise<ApiResponse<Word>> {
    const response = await fetch(`https://zpdic.ziphil.com/api/v1/dictionary/${identifier}/word`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': ZPDIC_API_KEY || '',
        },
        body: JSON.stringify({ word: wordData })
    });
    const status = response.status;
    const responseJson = await response.json();
    if (status !== 201) {
        if (status === 429 && !isRetry) {
            const retryAfterSeconds = Number(response.headers.get("retry-after"));
            console.error(`rate limit exceeded, retrying after ${retryAfterSeconds} seconds`);
            await new Promise(r => setTimeout(r, 1000 * retryAfterSeconds));
            return await createNewWord(identifier, wordData, true);
        }
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    } else {
        return { error: undefined, message: undefined, data: responseJson.word as Word };
    }
}

export async function overwriteWord(identifier: string, wordNumber: number, wordData: EditableWord, isRetry: boolean = false): Promise<ApiResponse<Word>> {
    const response = await fetch(`https://zpdic.ziphil.com/api/v1/dictionary/${identifier}/word/${wordNumber}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': ZPDIC_API_KEY || '',
        },
        body: JSON.stringify({ word: wordData })
    });
    const status = response.status;
    const responseJson = await response.json();
    if (status !== 200) {
        if (status === 429 && !isRetry) {
            const retryAfterSeconds = Number(response.headers.get("retry-after"));
            console.error(`rate limit exceeded, retrying after ${retryAfterSeconds} seconds`);
            await new Promise(r => setTimeout(r, 1000 * retryAfterSeconds));
            return await overwriteWord(identifier, wordNumber, wordData, true);
        }
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    } else {
        return { error: undefined, message: undefined, data: responseJson.word as Word };
    }
}

export async function deleteWord(identifier: string, wordNumber: number, isRetry: boolean = false): Promise<ApiResponse<Word>> {
    const response = await fetch(`https://zpdic.ziphil.com/api/v1/dictionary/${identifier}/word/${wordNumber}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': ZPDIC_API_KEY || '',
        }
    });
    const status = response.status;
    const responseJson = await response.json();
    if (status !== 200) {
        if (status === 429 && !isRetry) {
            const retryAfterSeconds = Number(response.headers.get("retry-after"));
            console.error(`rate limit exceeded, retrying after ${retryAfterSeconds} seconds`);
            await new Promise(r => setTimeout(r, 1000 * retryAfterSeconds));
            return await deleteWord(identifier, wordNumber, true);
        }
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    } else {
        return { error: undefined, message: undefined, data: responseJson.word as Word };
    }
}

// verbosity levels for word entry data:
// full: contains all fields
// web: contains only fields that are visible and editable in the web interface
// simple: contains only the required fields and one translation section

function termStringToTerms(
    termString: string | undefined,
    ignoredPattern = "[\\(（].*?[\\)）]"
): string[] {
    if (!termString) {
        return [];
    }
    const cleaned = termString.replace(
        new RegExp(ignoredPattern, "g"),
        ""
    );
    return cleaned
        .split(/[、,]/)
        .map(term => term.trim())
        .filter(term => term.length > 0);
}

// Data conversion

export function convertWordDataInput(
    {
        spelling,
        pronunciation,
        tags,
        definitions,
        notes,
        phrases,
        wordForms,
        relatedWords
    }: {
        spelling: string;
        pronunciation?: string;
        tags?: string[];
        definitions?: {
            partsOfSpeech?: string[];
            translation?: string;
            hidden: boolean;
        }[];
        notes?: {
            title?: string;
            text?: string;
            hidden?: boolean;
        }[];
        phrases?: {
            categories?: string[];
            phrase?: string;
            translation?: string;
            explanation?: string;
        }[];
        wordForms?: {
            category?: string;
            spelling?: string;
            pronunciation?: string;
        }[];
        relatedWords?: {
            categories?: string[];
            wordNumber?: number;
            spelling?: string;
        }[];
    }
): EditableWord {
    return {
        spelling,
        pronunciation,
        tags,
        sections: [
            {
                equivalents: definitions?.map(d => ({
                    titles: d.partsOfSpeech,
                    terms: termStringToTerms(d.translation),
                    termString: d.translation,
                    ignoredPattern: "[\\(（].*?[\\)）]",
                    hidden: d.hidden
                })),
                informations: notes?.map(n => ({
                    title: n.title,
                    text: n.text,
                    hidden: n.hidden
                })),
                phrases: phrases?.map(p => ({
                    titles: p.categories,
                    expression: p.phrase,
                    terms: termStringToTerms(p.translation),
                    termString: p.translation,
                    ignoredPattern: "[\\(（].*?[\\)）]",
                    text: p.explanation,
                    hidden: false
                })),
                variations: wordForms?.map(w => ({
                    title: w.category,
                    spelling: w.spelling,
                    pronunciation: w.pronunciation
                })),
                relations: relatedWords?.map(r => ({
                    titles: r.categories,
                    number: r.wordNumber,
                    spelling: r.spelling
                }))
            }
        ]
    };
}

export function convertWordDataOutput(wordData: WordWithExamples): {
    wordNumber: number;
    spelling: string;
    pronunciation?: string;
    tags?: string[];
    definitions?: {
        partsOfSpeech?: string[];
        translation?: string;
        hidden?: boolean;
    }[];
    notes?: {
        title?: string;
        text?: string;
        hidden?: boolean;
    }[];
    phrases?: {
        categories?: string[];
        phrase?: string;
        translation?: string;
        explanation?: string;
    }[];
    wordForms?: {
        category?: string;
        spelling?: string;
        pronunciation?: string;
    }[];
    relatedWords?: {
        categories?: string[];
        wordNumber?: number;
        spelling?: string;
    }[];
    numberOfExamples?: number;
} {
    return {
        wordNumber: wordData.number,
        spelling: wordData.spelling,
        pronunciation: wordData.pronunciation,
        tags: wordData.tags,
        definitions: wordData?.sections?.[0]?.equivalents?.map(e => ({
            partsOfSpeech: e.titles,
            translation: e.termString,
            hidden: e.hidden
        })),
        notes: wordData?.sections?.[0]?.informations?.map(i => ({
            title: i.title,
            text: i.text,
            hidden: i.hidden
        })),
        phrases: wordData?.sections?.[0]?.phrases?.map(p => ({
            categories: p.titles,
            phrase: p.expression,
            translation: p.termString,
            explanation: p.text
        })),
        wordForms: wordData?.sections?.[0]?.variations?.map(w => ({
            category: w.title,
            spelling: w.spelling,
            pronunciation: w.pronunciation
        })),
        relatedWords: wordData?.sections?.[0]?.relations?.map(r => ({
            categories: r.titles,
            wordNumber: r.number,
            spelling: r.spelling
        })),
        numberOfExamples: wordData?.examples?.length
    };
}

export function convertExamplesOutput(wordData: WordWithExamples): {
    sentence?: string;
    translation?: string;
    explanation?: string;
    tags?: string[];
    words?: number[];
}[] {
    return wordData?.examples?.map(e => ({
        sentence: e.sentence,
        translation: e.translation,
        explanation: e.supplement,
        tags: e.tags,
        words: e.words?.map(word => word.number)
    }))
}

/*
Tools:

get_word_by_number

search_words

create_word

delete_word

overwrite_word

all input and output data are in web format, which is the format used in the web interface of the dictionary management system.
*/