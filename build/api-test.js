import dotenv from "dotenv";
dotenv.config();
const ZPDIC_API_KEY = process.env.ZPDIC_API_KEY;
export async function getWordByWordNumber(identifier, wordNumber) {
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
export async function searchWords(identifier, queryParameters) {
    const queryString = new URLSearchParams(normalizeQueryParameters(queryParameters)).toString();
    console.log("Searching words with query string: ", queryString);
    const response = await fetch(`https://zpdic.ziphil.com/api/v1/dictionary/${identifier}/words?${queryString}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': ZPDIC_API_KEY || '',
        },
    });
    const status = response.status;
    const responseJson = await response.json();
    if (status !== 200) {
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    }
    else {
        return { error: undefined, message: undefined, data: responseJson.words };
    }
}
export async function createNewWord(identifier, wordData) {
    console.log("Creating new word with data: ", JSON.stringify(wordData));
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
    if (status !== 200 && status !== 201) {
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    }
    else {
        return { error: undefined, message: undefined, data: responseJson.word };
    }
}
export async function overwriteWord(identifier, wordNumber, wordData) {
    console.log("Editing new word with data: ", JSON.stringify(wordData));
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
    if (status !== 200 && status !== 201) {
        return { error: responseJson.error, message: responseJson.message, data: undefined };
    }
    else {
        return { error: undefined, message: undefined, data: responseJson.word };
    }
}
export async function deleteWord(identifier, wordNumber) {
    const response = await fetch(`https://zpdic.ziphil.com/api/v1/dictionary/${identifier}/word/${wordNumber}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': ZPDIC_API_KEY || '',
        }
    });
    const status = response.status;
    const responseJson = await response.json();
    if (status !== 200 && status !== 201) {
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
    const cleaned = termString.overwrite(new RegExp(ignoredPattern, "g"), "");
    return cleaned
        .split(/[、,]/)
        .map(term => term.trim())
        .filter(term => term.length > 0);
}
// Data conversion functions between web, simple, and full word data formats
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
// function simpleToWordData(
//     {
//         spelling,
//         pronunciation,
//         tags,
//         partsOfSpeech,
//         translation
//     }: {
//         spelling: string;
//         pronunciation?: string;
//         tags?: string[];
//         partsOfSpeech?: string[];
//         translation?: string;
//     }
// ): EditableWord {
//     return {
//         spelling,
//         pronunciation,
//         tags,
//         sections: [
//             {
//                 equivalents: [
//                     {
//                         titles: partsOfSpeech,
//                         terms: termStringToTerms(translation),
//                         termString: translation,
//                         ignoredPattern: "[\\(（].*?[\\)）]",
//                         hidden: false
//                     }
//                 ],
//                 informations: [],
//                 phrases: [],
//                 variations: [],
//                 relations: []
//             }
//         ]
//     };
// }
export function convertWordDataOutput(wordData) {
    return {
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
        }))
    };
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
// const identifier = "8529"; // Overwrite with your actual identifier
// const word: ApiResponse<Word> = await getWordByWordNumber(
//     "8529",
//     3
// );
// console.log(JSON.stringify(word.data));
