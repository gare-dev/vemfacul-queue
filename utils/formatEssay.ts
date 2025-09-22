function formatRedacaoFeedback(apiResponse: string): string {
    let text = apiResponse.replace(/\*\*(.*?)\*\*/g, '$1');
    text = text.replace(/^\s*\*\s*/gm, '- ');
    text = text.replace(/\n{2,}/g, '\n\n');
    text = text.trim();

    return text;
}

export default formatRedacaoFeedback