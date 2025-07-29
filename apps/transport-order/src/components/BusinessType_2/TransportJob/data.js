// src/data.js
export const vehicles = [
    { 
        id: 1, 
        name: "Van 1", 
        vehicleNo: "WP-CAB-1234", 
        capacity: 500, 
        driver: "John Silva",
        active: true,
        branches: [
            { id: 1, name: "Dehiwala Branch", itemCount: 150, shift: "day" },
            { id: 7, name: "Ja-Ela Branch", itemCount: 90, shift: "night" }
        ]
    },
    { 
        id: 2, 
        name: "Bus A", 
        vehicleNo: "WP-BUS-5678", 
        capacity: 800, 
        driver: "Pradeep Kumar",
        active: true,
        branches: [
            { id: 12, name: "Gampaha Branch", itemCount: 310, shift: "day" },
            { id: 16, name: "Battaramulla Branch", itemCount: 155, shift: "day" },
            { id: 22, name: "Katugastota Branch", itemCount: 145, shift: "night" }
        ]
    },
    { 
        id: 3, 
        name: "Truck B", 
        vehicleNo: "WP-TRK-9012", 
        capacity: 1200, 
        driver: "Sunil Fernando",
        active: false,
        branches: []
    },
    { 
        id: 4, 
        name: "Van 2", 
        vehicleNo: "WP-CAB-3456", 
        capacity: 450, 
        driver: "Rajesh Perera",
        active: true,
        branches: []
    },
    { 
        id: 5, 
        name: "Mini Bus", 
        vehicleNo: "WP-MB-7890", 
        capacity: 600, 
        driver: "Kamal Jayasinghe",
        active: false,
        branches: []
    },
];

export const outlets = [
    {
        id: 1,
        name: "Colombo South",
        branches: [
            { id: 1, name: "Dehiwala Branch", itemCount: 150, shift: "day" },
            { id: 2, name: "Mount Lavinia Branch", itemCount: 200, shift: "night" },
            { id: 3, name: "Kalubowila Branch", itemCount: 120, shift: "day" },
            { id: 4, name: "Nugegoda Branch", itemCount: 180, shift: "day" },
            { id: 5, name: "Maharagama Branch", itemCount: 95, shift: "night" }
        ]
    },
    {
        id: 2, 
        name: "Colombo West",
        branches: [
            { id: 6, name: "Negombo Branch", itemCount: 180, shift: "day" },
            { id: 7, name: "Ja-Ela Branch", itemCount: 90, shift: "night" },
            { id: 8, name: "Wattala Branch", itemCount: 250, shift: "day" },
            { id: 9, name: "Kelaniya Branch", itemCount: 160, shift: "night" },
            { id: 10, name: "Peliyagoda Branch", itemCount: 140, shift: "day" }
        ]
    },
    {
        id: 3,
        name: "Colombo North",
        branches: [
            { id: 11, name: "Kiribathgoda Branch", itemCount: 220, shift: "night" },
            { id: 12, name: "Gampaha Branch", itemCount: 310, shift: "day" },
            { id: 13, name: "Ragama Branch", itemCount: 130, shift: "day" },
            { id: 14, name: "Mirigama Branch", itemCount: 175, shift: "night" }
        ]
    },
    {
        id: 4,
        name: "Colombo East",
        branches: [
            { id: 15, name: "Kottawa Branch", itemCount: 190, shift: "day" },
            { id: 16, name: "Battaramulla Branch", itemCount: 155, shift: "day" },
            { id: 17, name: "Rajagiriya Branch", itemCount: 125, shift: "night" },
            { id: 18, name: "Thalawathugoda Branch", itemCount: 210, shift: "day" },
            { id: 19, name: "Malabe Branch", itemCount: 240, shift: "night" }
        ]
    },
    {
        id: 5,
        name: "Kandy Region",
        branches: [
            { id: 20, name: "Kandy City Branch", itemCount: 280, shift: "day" },
            { id: 21, name: "Peradeniya Branch", itemCount: 165, shift: "night" },
            { id: 22, name: "Katugastota Branch", itemCount: 145, shift: "night" },
            { id: 23, name: "Gampola Branch", itemCount: 200, shift: "day" }
        ]
    },
    {
        id: 6,
        name: "Galle Region", 
        branches: [
            { id: 24, name: "Galle Fort Branch", itemCount: 225, shift: "day" },
            { id: 25, name: "Hikkaduwa Branch", itemCount: 185, shift: "day" },
            { id: 26, name: "Ambalangoda Branch", itemCount: 110, shift: "night" },
            { id: 27, name: "Bentota Branch", itemCount: 135, shift: "night" }
        ]
    }
];
