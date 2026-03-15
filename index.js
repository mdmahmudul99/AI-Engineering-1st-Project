const input = document.querySelector("#ticker_input");
const plusBtn = document.querySelector("#plus_btn");
const tickerShowingP = document.querySelector("#ticker_showing_p");
const generateReport = document.querySelector("#generate_report");
const inputLabel = document.getElementsByTagName("label")[0];
const loaderDiv = document.querySelector("#loader_img_div");
const loadingP = document.querySelector("#loading_time_p");
const reportContentPre = document.querySelector("#report_content_pre");


let tickerArr = [];

document.querySelector("#ticker_collecting_form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value.length > 2) {
        generateReport.disabled = false;
        tickerArr.push(input.value.toUpperCase());
        input.value = '';

        tickerShowingP.textContent = "";

        tickerArr.forEach( ticker => {
            const singleTickerSpan = document.createElement("span");
            singleTickerSpan.textContent = `${ticker},`;
            singleTickerSpan.classList.add("single_ticker_span")
            tickerShowingP.appendChild(singleTickerSpan);
        }) 
    } else {
        inputLabel.textContent = "You must add at least one ticker. A ticker is a 3 letter or more code for a stock. E.g TSLA for Tesla."
        inputLabel.style.color = "red";
        input.value = '';
    }
})


// Generate Report Button Click Event
generateReport.addEventListener("click", () => {
    document.querySelector("#sec_1").style.display = "none";
    document.querySelector("#sec_2").style.display = "flex";

    generateFullReport();
})



// API Fetching Functions


function getDate() {
    const date = new Date();

    const cmm = String(date.getMonth() + 1).padStart(2, '0');
    const cdd = String(date.getDate()).padStart(2, '0');

    date.setDate(date.getDate() - 3);

    const yyyy = date.getFullYear();
    const pmm = String(date.getMonth() + 1).padStart(2, '0');
    const pdd = String(date.getDate()).padStart(2, '0');

    const dateArr = [`${yyyy}-${cmm}-${cdd}`, `${yyyy}-${pmm}-${pdd}`]
    return dateArr;
}

async function generateFullReport() {
    try {
        const stockData = await Promise.all(
            tickerArr.map(
                async (ticker) => {
                    const url = `https://api.massive.com/v2/aggs/ticker/${ticker}/range/1/day/${getDate()[1]}/${getDate()[0]}?apiKey=D6mf946cSBRnz1a537pT0w0AquH4jEbf`;

                    const response = await fetch(url);
                    const data = await response.json();
                    
                    if (!response.ok) {
                        throw new Error(`Error fetching data for ${ticker}: ${data.error.message}`);
                    }
                    return data;
                }
            
            )
        )

    loadingP.textContent = "Collecting Data...";
    fetchDataPassing(stockData[0]);

    } catch (err) {
        console.error("Error Collecting Data:", err); 
        loadingP.textContent = `Error Collecting Data: ${err.message}`;
    }
}


let tickerName = ""; // Declare tickerName in a broader scope to access it in multiple functions

function fetchDataPassing(stockData) {
    tickerName = stockData.ticker;
    
    const question = `Here is the 3 days stock data for ${tickerName} : ${JSON.stringify(stockData.results[0])}. Based on this data you will predict and explain in 35 words or less, will the stock price go up or down tomorrow? And don't worry, it's just for fun not for financial advice.`;
    OpenRouterAPIRequest(question);
}


// OpenRouter API Request

async function OpenRouterAPIRequest(question) {
    try {
        loadingP.textContent = "Generating Report...";
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: 'Bearer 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',
                "Content-Type": "application/json"
            },
            body: JSON.stringify ({
                model: "nvidia/nemotron-3-super-120b-a12b:free",
                messages: [
                    {
                        role: "system",
                        content: "You are a good stock predictor."
                    }, 
                    {
                        role: "user",
                        content: question
                    }
                ]
            })
        }) 

        
        if (!response.ok) {
            throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
        } else{
            const data = await response.json();

            reportContentPre.textContent = `
Ticker: ${tickerName}
~
${data.choices[0].message.content}
            `;
            
            document.querySelector("#sec_2").style.display = "none";
            document.querySelector("#sec_3").style.display = "flex";
        }

        
    } catch (err) {
        console.error("Error OpenRouter API request:", err);
        loadingP.textContent = `Error  creating report(OpenRouter)- ${err.message}`;
    }
} 