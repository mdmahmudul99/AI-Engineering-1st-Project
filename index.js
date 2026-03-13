const input = document.querySelector("#ticker_input");
const plusBtn = document.querySelector("#plus_btn");
const tickerShowingP = document.querySelector("#ticker_showing_p");
const generateReport = document.querySelector("#generate_report");
const inputLabel = document.getElementsByTagName("label")[0];
const loaderDiv = document.querySelector("#loader_img_div");
const loadingP = document.querySelector("#loading_time_p");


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
    // fetchReport(fetchingStockCurrentData, fetchingStockPastData);
    generateFullReport();
})



// API Fetching Functions


function getDate(n) {
    const date = new Date();
    date.setDate(date.getDate() - n);

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}`;
}

async function generateFullReport() {
    try {
        const [currentData, pastData] = await Promise.all(
            [
                fetchingStockCurrentData(), // If resolved, currentData will be assigned the resolved value of fetchingStockCurrentData()
                fetchingStockPastData() // If resolved, pastData will be assigned the resolved value of fetchingStockPastData()
            ]
        )

        loadingP.textContent = "Creating report...";

        fetchCurrentReport(currentData);
        fetchPastReport(pastData);

    } catch (err) {
        console.error("Error generating report:", err); // if rejected, the error will be caught here and logged to the console
        loadingP.textContent = `Error generating report: ${err.message}`;
    }
}


async function fetchingStockCurrentData() {

    const stockData = await Promise.all(tickerArr.map(
        async (ticker) => {
            const url = `https://api.massive.com/v3/reference/tickers?ticker=${ticker}&market=stocks&date=${getDate(0)}&active=true&sort=ticker&apiKey=D6mf946cSBRnz1a537pT0w0AquH4jEbf`
            const response = await fetch(url);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(`Error fetching data for ${ticker}: ${data.error.message}`);
            }
            return data;
        }
    )) 
    return stockData;
    
}


async function fetchingStockPastData() {

    const stockData = await Promise.all(tickerArr.map(
        async (ticker) => {
            const url = `https://api.massive.com/v3/reference/tickers?ticker=${ticker}&market=stocks&date=${getDate(3)}&active=true&sort=ticker&apiKey=D6mf946cSBRnz1a537pT0w0AquH4jEbf`
            const response = await fetch(url);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(`Error fetching data for ${ticker}: ${data.error.message}`);
            }
            return data;
        }
    ))
    
    return stockData; 
}



function fetchCurrentReport(fetchCurrentData) {
    console.log("Current Data:", fetchCurrentData);
}

function fetchPastReport(fetchPastData) {
    console.log("Past Data:", fetchPastData);
}