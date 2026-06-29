import dotenv from "dotenv";
dotenv.config({ quiet: true });
const ZPDIC_API_KEY = process.env.ZPDIC_API_KEY;
;
export async function getWordByWordNumber(identifier, wordNumber, isRetry = false) {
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
    }
    else {
        return { error: undefined, message: undefined, data: responseJson.word };
    }
}
function normalizeQueryParameters(queryParameters) {
    const normalized = { ...queryParameters };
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
export function convertQueryParameters(// MCP semantics to ZpDic API names
{ searchString, searchScope, matchType, orderBy, orderDirection, ignoreCase, skip, limit }) {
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
    };
}
export async function searchWords(identifier, queryParameters, isRetry = false) {
    const queryString = new URLSearchParams(normalizeQueryParameters(queryParameters)).toString();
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
    }
    else {
        return { error: undefined, message: undefined, data: responseJson };
    }
}
export async function createNewWord(identifier, wordData, isRetry = false) {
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
    }
    else {
        return { error: undefined, message: undefined, data: responseJson.word };
    }
}
export async function overwriteWord(identifier, wordNumber, wordData, isRetry = false) {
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
    }
    else {
        return { error: undefined, message: undefined, data: responseJson.word };
    }
}
export async function deleteWord(identifier, wordNumber, isRetry = false) {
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
    }
    else {
        return { error: undefined, message: undefined, data: responseJson.word };
    }
}
// verbosity levels for word entry data:
// full: contains all fields
// web: contains only fields that are visible and editable in the web interface
// simple: contains only the required fields and one translation section
function termStringToTerms(termString, ignoredPattern = "[\\(（].*?[\\)）]") {
    if (!termString) {
        return [];
    }
    const cleaned = termString.replace(new RegExp(ignoredPattern, "g"), "");
    return cleaned
        .split(/[、,]/)
        .map(term => term.trim())
        .filter(term => term.length > 0);
}
// Data conversion
export function convertWordDataInput({ spelling, pronunciation, tags, definitions, notes, phrases, wordForms, relatedWords }) {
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
export function convertWordDataOutput(wordData) {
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
export function convertExamplesOutput(wordData) {
    return wordData?.examples?.map(e => ({
        sentence: e.sentence,
        translation: e.translation,
        explanation: e.supplement,
        tags: e.tags,
        words: e.words?.map(word => word.number)
    }));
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
