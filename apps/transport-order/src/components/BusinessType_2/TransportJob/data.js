// src/data.js
export const vehicles = [
    { id: "veh1", name: "Van 1", vehicleNo: "WP-CAB-1234", capacity: 500, driver: "John Silva" },
    { id: "veh2", name: "Bus A", vehicleNo: "WP-BUS-5678", capacity: 800, driver: "Pradeep Kumar" },
    { id: "veh3", name: "Truck B", vehicleNo: "WP-TRK-9012", capacity: 1200, driver: "Sunil Fernando" },
    { id: "veh4", name: "Van 2", vehicleNo: "WP-CAB-3456", capacity: 450, driver: "Rajesh Perera" },
    { id: "veh5", name: "Mini Bus", vehicleNo: "WP-MB-7890", capacity: 600, driver: "Kamal Jayasinghe" },
];

export const outlets = [
    {
        id: "outlet1",
        name: "Colombo South",
        branches: [
            { id: "br1", name: "Dehiwala Branch", itemCount: 150 },
            { id: "br2", name: "Mount Lavinia Branch", itemCount: 200 },
            { id: "br3", name: "Kalubowila Branch", itemCount: 120 },
            { id: "br4", name: "Nugegoda Branch", itemCount: 180 },
            { id: "br5", name: "Maharagama Branch", itemCount: 95 }
        ]
    },
    {
        id: "outlet2", 
        name: "Colombo West",
        branches: [
            { id: "br6", name: "Negombo Branch", itemCount: 180 },
            { id: "br7", name: "Ja-Ela Branch", itemCount: 90 },
            { id: "br8", name: "Wattala Branch", itemCount: 250 },
            { id: "br9", name: "Kelaniya Branch", itemCount: 160 },
            { id: "br10", name: "Peliyagoda Branch", itemCount: 140 }
        ]
    },
    {
        id: "outlet3",
        name: "Colombo North",
        branches: [
            { id: "br11", name: "Kiribathgoda Branch", itemCount: 220 },
            { id: "br12", name: "Gampaha Branch", itemCount: 310 },
            { id: "br13", name: "Ragama Branch", itemCount: 130 },
            { id: "br14", name: "Mirigama Branch", itemCount: 175 }
        ]
    },
    {
        id: "outlet4",
        name: "Colombo East",
        branches: [
            { id: "br15", name: "Kottawa Branch", itemCount: 190 },
            { id: "br16", name: "Battaramulla Branch", itemCount: 155 },
            { id: "br17", name: "Rajagiriya Branch", itemCount: 125 },
            { id: "br18", name: "Thalawathugoda Branch", itemCount: 210 },
            { id: "br19", name: "Malabe Branch", itemCount: 240 }
        ]
    },
    {
        id: "outlet5",
        name: "Kandy Region",
        branches: [
            { id: "br20", name: "Kandy City Branch", itemCount: 280 },
            { id: "br21", name: "Peradeniya Branch", itemCount: 165 },
            { id: "br22", name: "Katugastota Branch", itemCount: 145 },
            { id: "br23", name: "Gampola Branch", itemCount: 200 }
        ]
    },
    {
        id: "outlet6",
        name: "Galle Region", 
        branches: [
            { id: "br24", name: "Galle Fort Branch", itemCount: 225 },
            { id: "br25", name: "Hikkaduwa Branch", itemCount: 185 },
            { id: "br26", name: "Ambalangoda Branch", itemCount: 110 },
            { id: "br27", name: "Bentota Branch", itemCount: 135 }
        ]
    }
];
