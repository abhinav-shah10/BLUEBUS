
async function findCombinations() {

    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;

    let result = document.getElementById("result");

    result.innerHTML = "<p>Searching for available seats...</p>";

    try {

        let response = await fetch("http://127.0.0.1:3000/api/combinations?from=" + from + "&to=" + to);

        let data = await response.json();

        if (!response.ok) {
            result.innerHTML = "<p>" + data.message + "</p>";
            return;
        }

        result.innerHTML = "";

        if (data.combinations.length === 0) {
            result.innerHTML = "<p>No combinations available.</p>";
            return;
        }

        data.combinations.forEach(combination => {

            let card = document.createElement("div");
            card.className = "combination-card";

            let heading = document.createElement("h3");
            heading.textContent = "Combination " + combination.id;
            card.appendChild(heading);

            combination.seats.forEach(seat => {

                let details = document.createElement("p");

                details.textContent =
                    seat.from + " → " + seat.to +
                    " | " + seat.seat +
                    " (" + seat.type + ")" +
                    " | ₹" + seat.price;

                card.appendChild(details);

            });

            let fare = document.createElement("h3");
            fare.textContent = "Total Fare: ₹" + combination.totalFare;

            card.appendChild(fare);

            let button = document.createElement("button");
            button.textContent = "Select Combination";

            button.onclick = async function() {

                button.disabled = true;
                button.textContent = "Booking...";

                try {

                    let bookingResponse = await fetch(
                        "http://localhost:3000/api/bookings",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                seats: combination.seats
                            })
                        }
                    );

                    let bookingData = await bookingResponse.json();

                    if (!bookingResponse.ok) {

                        alert(bookingData.message);

                        button.disabled = false;
                        button.textContent = "Select Combination";

                        return;
                    }

                    card.innerHTML = "";

                    let success = document.createElement("h2");
                    success.textContent = "Booking Confirmed!";
                    success.style.color = "green";

                    let bookingId = document.createElement("p");
                    bookingId.textContent =
                        "Booking ID: " + bookingData.bookingId;

                    let total = document.createElement("h3");
                    total.textContent =
                        "Total Fare: ₹" + bookingData.totalFare;

                    card.appendChild(success);
                    card.appendChild(bookingId);
                    card.appendChild(total);

                    bookingData.seats.forEach(seat => {

                        let details = document.createElement("p");

                        details.textContent =
                            seat.from + " → " + seat.to +
                            " | " + seat.seat +
                            " (" + seat.type + ")";

                        card.appendChild(details);

                    });

                } catch (error) {

                    alert("Unable to connect to backend.");

                    button.disabled = false;
                    button.textContent = "Select Combination";

                }

            };

            card.appendChild(button);

            result.appendChild(card);

        });

    } catch (error) {

        result.innerHTML =
            "<p>Unable to connect to the server. Check your backend.</p>";

    }
}
