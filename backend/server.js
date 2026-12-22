
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(cors());
app.use(express.json());

// Bus stops
const stops = [
    "Patna",
    "Varanasi",
    "Prayagraj",
    "Delhi"
];

// Seat details
const seats = [
    {
        id: 1,
        name: "S1",
        type: "Sleeper",
        available: [true, false, false],
        price: 500
    },
    {
        id: 2,
        name: "S2",
        type: "Sleeper",
        available: [true, true, false],
        price: 600
    },
    {
        id: 3,
        name: "A1",
        type: "Seater",
        available: [false, true, true],
        price: 300
    },
    {
        id: 4,
        name: "A2",
        type: "Seater",
        available: [true, true, true],
        price: 350
    }
];
let bookings = [];
// Home page
app.get("/", (req, res) => {
    res.send("Welcome to SeatShift Backend!");
});

// Display all seats
app.get("/api/seats", (req, res) => {
    res.json(seats);
});

// Check availability for a route
app.get("/api/availability", (req, res) => {

    let from = req.query.from;
    let to = req.query.to;

    let start = stops.indexOf(from);
    let end = stops.indexOf(to);

    if(start === -1 || end === -1 || start >= end) {
        return res.status(400).json({
            message: "Invalid journey route"
        });
    }

    let result = [];

    for(let seat of seats) {

        let free = true;

        for(let i = start; i < end; i++) {

            if(seat.available[i] === false) {
                free = false;
                break;
            }

        }

        result.push({
            name: seat.name,
            type: seat.type,
            available: free,
            price: seat.price
        });

    }

    res.json({
        source: from,
        destination: to,
        availableSeats: result
    });

});

app.get("/api/combinations", (req, res) => {

    let from = req.query.from;
    let to = req.query.to;

    let start = stops.indexOf(from);
    let end = stops.indexOf(to);

    if (start === -1 || end === -1 || start >= end) {
        return res.status(400).json({
            message: "Invalid journey"
        });
    }

    let combinations = [];

    function generate(index, current, totalFare) {

        if (index === end) {
            combinations.push({
                id: combinations.length + 1,
                seats: [...current],
                totalFare: totalFare
            });
            return;
        }

        for (let seat of seats) {

            if (seat.available[index] === true) {

                current.push({
                    from: stops[index],
                    to: stops[index + 1],
                    seat: seat.name,
                    type: seat.type,
                    price: seat.price
                });

                generate(index + 1, current, totalFare + seat.price);

                current.pop();
            }
        }
    }

    generate(start, [], 0);

    res.json({
        source: from,
        destination: to,
        totalCombinations: combinations.length,
        combinations: combinations
    });

});

app.post("/api/bookings", (req, res) => {

    let selectedSeats = req.body.seats;

    if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
        return res.status(400).json({
            message: "No seats selected"
        });
    }

    let bookingDetails = [];
    let totalFare = 0;

    // First check availability of every selected seat
    for (let item of selectedSeats) {

        let start = stops.indexOf(item.from);
        let end = stops.indexOf(item.to);

        if (start < 0 || end !== start + 1) {
            return res.status(400).json({
                message: "Invalid journey segment"
            });
        }

        let seat = seats.find(s => s.name === item.seat);

        if (!seat || seat.available[start] !== true) {
            return res.status(409).json({
                message: "A selected seat is no longer available"
            });
        }

        bookingDetails.push({
            from: item.from,
            to: item.to,
            seat: seat.name,
            type: seat.type,
            price: seat.price
        });

        totalFare += seat.price;
    }

    // Reserve seats only after all checks pass
    for (let item of bookingDetails) {
        let index = stops.indexOf(item.from);
        let seat = seats.find(s => s.name === item.seat);

        seat.available[index] = false;
    }

    let booking = {
        bookingId: "SS" + (bookings.length + 1001),
        seats: bookingDetails,
        totalFare: totalFare,
        status: "Confirmed"
    };

    bookings.push(booking);

    res.status(201).json(booking);

});

app.post("/api/bookings", (req, res) => {

    let selectedSeats = req.body.seats;

    if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
        return res.status(400).json({
            message: "No seats selected"
        });
    }

    let bookingDetails = [];
    let totalFare = 0;

    for (let item of selectedSeats) {

        let start = stops.indexOf(item.from);
        let end = stops.indexOf(item.to);

        if (start < 0 || end !== start + 1) {
            return res.status(400).json({
                message: "Invalid journey segment"
            });
        }

        let seat = seats.find(s => s.name === item.seat);

        if (!seat || seat.available[start] !== true) {
            return res.status(409).json({
                message: "Seat is no longer available"
            });
        }

        bookingDetails.push({
            from: item.from,
            to: item.to,
            seat: seat.name,
            type: seat.type,
            price: seat.price
        });

        totalFare += seat.price;
    }

    for (let item of bookingDetails) {
        let index = stops.indexOf(item.from);
        let seat = seats.find(s => s.name === item.seat);

        seat.available[index] = false;
    }

    let booking = {
        bookingId: "SS" + (bookings.length + 1001),
        seats: bookingDetails,
        totalFare: totalFare,
        status: "Confirmed"
    };

    bookings.push(booking);

    res.status(201).json(booking);

});

// Start server
app.listen(3000, () => {
    console.log("SeatShift server running on port 3000");
});


app.get("/api/segment-options", (req, res) => {
    let from = req.query.from;
    let to = req.query.to;

    let start = stops.indexOf(from);
    let end = stops.indexOf(to);

    if (start === -1 || end === -1 || start >= end) {
        return res.status(400).json({
            message: "Invalid journey"
        });
    }

    let options = [];

    for (let i = start; i < end; i++) {
        let segmentSeats = [];

        for (let seat of seats) {
            if (seat.available[i] === true) {
                segmentSeats.push({
                    name: seat.name,
                    type: seat.type,
                    price: seat.price
                });
            }
        }

        options.push({
            from: stops[i],
            to: stops[i + 1],
            seats: segmentSeats
        });
    }

    res.json(options);
});
