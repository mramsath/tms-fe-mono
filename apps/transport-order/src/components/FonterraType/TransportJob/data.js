// src/data.js
export const vehicles = [
    { 
        id: 1, 
        name: "Van 1", 
        vehicleNo: "WP-CAB-1234", 
        vehicleNumber: "WP-CAB-1234",
        capacity: 500, 
        driver: "John Silva",
        driverName: "John Silva",
        active: true,
        transportOrderDTOS: [
            { 
                id: 1, 
                name: "Dehiwala Branch", 
                branchName: "Dehiwala Branch", 
                packageQty: 150, 
                itemCount: 150, 
                shift: "day",
                orderId: "MC 123301978872991",
                branchAddress: {
                    street: "No. 45, Galle Road",
                    area: "Dehiwala",
                    city: "Dehiwala-Mount Lavinia",
                    state: "Western Province",
                    postalCode: "10350"
                },
                packageDTOS: [
                    {
                        description: "Fresh Vegetables Package",
                        packageQty: { parsedValue: 50 },
                        transportItemDTOS: [
                            {
                                product: { name: "Carrots" },
                                totalItemQty: { parsedValue: 25 }
                            },
                            {
                                product: { name: "Cabbage" },
                                totalItemQty: { parsedValue: 15 }
                            }
                        ]
                    },
                    {
                        description: "Dairy Products Package",
                        packageQty: { parsedValue: 100 },
                        transportItemDTOS: [
                            {
                                product: { name: "Fresh Milk" },
                                totalItemQty: { parsedValue: 60 }
                            },
                            {
                                product: { name: "Cheese" },
                                totalItemQty: { parsedValue: 40 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 7, 
                name: "Ja-Ela Branch", 
                branchName: "Ja-Ela Branch", 
                packageQty: 90, 
                itemCount: 90, 
                shift: "night",
                orderId: "MC 123301978872992",
                branchAddress: {
                    street: "No. 123, Negombo Road",
                    area: "Ja-Ela",
                    city: "Ja-Ela",
                    state: "Western Province",
                    postalCode: "11350"
                },
                packageDTOS: [
                    {
                        description: "Bakery Items Package",
                        packageQty: { parsedValue: 90 },
                        transportItemDTOS: [
                            {
                                product: { name: "Bread Loaves" },
                                totalItemQty: { parsedValue: 50 }
                            },
                            {
                                product: { name: "Pastries" },
                                totalItemQty: { parsedValue: 40 }
                            }
                        ]
                    }
                ]
            }
        ],
        transportIds: [1, 7],
        // Keep branches for backward compatibility
        branches: [
            { id: 1, name: "Dehiwala Branch", itemCount: 150, shift: "day" },
            { id: 7, name: "Ja-Ela Branch", itemCount: 90, shift: "night" }
        ]
    },
    { 
        id: 2, 
        name: "Bus A", 
        vehicleNo: "WP-BUS-5678", 
        vehicleNumber: "WP-BUS-5678",
        capacity: 800, 
        driver: "Pradeep Kumar",
        driverName: "Pradeep Kumar",
        active: true,
        transportOrderDTOS: [
            { 
                id: 12, 
                name: "Gampaha Branch", 
                branchName: "Gampaha Branch", 
                packageQty: 310, 
                itemCount: 310, 
                shift: "day",
                orderId: "MC 123301978872993",
                branchAddress: {
                    street: "No. 67, Main Street",
                    area: "Gampaha Town",
                    city: "Gampaha",
                    state: "Western Province",
                    postalCode: "11000"
                },
                packageDTOS: [
                    {
                        description: "Frozen Foods Package",
                        packageQty: { parsedValue: 150 },
                        transportItemDTOS: [
                            {
                                product: { name: "Frozen Fish" },
                                totalItemQty: { parsedValue: 80 }
                            },
                            {
                                product: { name: "Frozen Chicken" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    },
                    {
                        description: "Canned Goods Package",
                        packageQty: { parsedValue: 160 },
                        transportItemDTOS: [
                            {
                                product: { name: "Canned Beans" },
                                totalItemQty: { parsedValue: 90 }
                            },
                            {
                                product: { name: "Canned Tomatoes" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 16, 
                name: "Battaramulla Branch", 
                branchName: "Battaramulla Branch", 
                packageQty: 155, 
                itemCount: 155, 
                shift: "day",
                orderId: "MC 123301978872994",
                branchAddress: {
                    street: "No. 89, Parliament Road",
                    area: "Battaramulla",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10120"
                },
                packageDTOS: [
                    {
                        description: "Beverages Package",
                        packageQty: { parsedValue: 155 },
                        transportItemDTOS: [
                            {
                                product: { name: "Soft Drinks" },
                                totalItemQty: { parsedValue: 85 }
                            },
                            {
                                product: { name: "Fruit Juices" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 22, 
                name: "Katugastota Branch", 
                branchName: "Katugastota Branch", 
                packageQty: 145, 
                itemCount: 145, 
                shift: "night",
                orderId: "MC 123301978872995",
                branchAddress: {
                    street: "No. 234, Kandy Road",
                    area: "Katugastota",
                    city: "Kandy",
                    state: "Central Province",
                    postalCode: "20800"
                },
                packageDTOS: [
                    {
                        description: "Snacks Package",
                        packageQty: { parsedValue: 145 },
                        transportItemDTOS: [
                            {
                                product: { name: "Potato Chips" },
                                totalItemQty: { parsedValue: 75 }
                            },
                            {
                                product: { name: "Biscuits" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    }
                ]
            }
        ],
        transportIds: [12, 16, 22],
        // Keep branches for backward compatibility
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
        vehicleNumber: "WP-TRK-9012",
        capacity: 1200, 
        driver: "Sunil Fernando",
        driverName: "Sunil Fernando",
        active: false,
        transportOrderDTOS: [],
        transportIds: [],
        branches: []
    },
    { 
        id: 4, 
        name: "Van 2", 
        vehicleNo: "WP-CAB-3456", 
        vehicleNumber: "WP-CAB-3456",
        capacity: 450, 
        driver: "Rajesh Perera",
        driverName: "Rajesh Perera",
        active: true,
        transportOrderDTOS: [],
        transportIds: [],
        branches: []
    },
    { 
        id: 5, 
        name: "Mini Bus", 
        vehicleNo: "WP-MB-7890", 
        vehicleNumber: "WP-MB-7890",
        capacity: 600, 
        driver: "Kamal Jayasinghe",
        driverName: "Kamal Jayasinghe",
        active: false,
        transportOrderDTOS: [],
        transportIds: [],
        branches: []
    },
];

export const outlets = [
    {
        id: 1,
        name: "Colombo South",
        locationName: "Colombo South",
        locationId: 1,
        transportOrderDTOS: [
            { 
                id: 1, 
                name: "Dehiwala Branch", 
                branchName: "Dehiwala Branch", 
                packageQty: 150, 
                itemCount: 150, 
                shift: "day",
                orderId: "MC 123301978872991",
                deliveryDateFrom: "2024-12-16T12:00:00.000Z", // Today - Fixed date for testing
                branchAddress: {
                    street: "No. 45, Galle Road",
                    area: "Dehiwala",
                    city: "Dehiwala-Mount Lavinia",
                    state: "Western Province",
                    postalCode: "10350"
                },
                packageDTOS: [
                    {
                        description: "Fresh Vegetables Package",
                        packageQty: { parsedValue: 50 },
                        transportItemDTOS: [
                            {
                                product: { name: "Carrots" },
                                totalItemQty: { parsedValue: 25 }
                            },
                            {
                                product: { name: "Cabbage" },
                                totalItemQty: { parsedValue: 15 }
                            }
                        ]
                    },
                    {
                        description: "Dairy Products Package",
                        packageQty: { parsedValue: 100 },
                        transportItemDTOS: [
                            {
                                product: { name: "Fresh Milk" },
                                totalItemQty: { parsedValue: 60 }
                            },
                            {
                                product: { name: "Cheese" },
                                totalItemQty: { parsedValue: 40 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 2, 
                name: "Mount Lavinia Branch", 
                branchName: "Mount Lavinia Branch", 
                packageQty: 200, 
                itemCount: 200, 
                shift: "night",
                orderId: "MC 123301978872996",
                deliveryDateFrom: "2024-12-15T12:00:00.000Z", // Yesterday - Fixed date for testing
                branchAddress: {
                    street: "No. 78, Hotel Road",
                    area: "Mount Lavinia",
                    city: "Dehiwala-Mount Lavinia",
                    state: "Western Province",
                    postalCode: "10370"
                },
                packageDTOS: [
                    {
                        description: "Meat Products Package",
                        packageQty: { parsedValue: 200 },
                        transportItemDTOS: [
                            {
                                product: { name: "Fresh Beef" },
                                totalItemQty: { parsedValue: 120 }
                            },
                            {
                                product: { name: "Fresh Pork" },
                                totalItemQty: { parsedValue: 80 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 3, 
                name: "Kalubowila Branch", 
                branchName: "Kalubowila Branch", 
                packageQty: 120, 
                itemCount: 120, 
                shift: "day",
                orderId: "MC 123301978872997",
                branchAddress: {
                    street: "No. 156, High Level Road",
                    area: "Kalubowila",
                    city: "Dehiwala-Mount Lavinia",
                    state: "Western Province",
                    postalCode: "10350"
                },
                packageDTOS: [
                    {
                        description: "Household Items Package",
                        packageQty: { parsedValue: 120 },
                        transportItemDTOS: [
                            {
                                product: { name: "Detergents" },
                                totalItemQty: { parsedValue: 70 }
                            },
                            {
                                product: { name: "Soap" },
                                totalItemQty: { parsedValue: 50 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 4, 
                name: "Nugegoda Branch", 
                branchName: "Nugegoda Branch", 
                packageQty: 180, 
                itemCount: 180, 
                shift: "day",
                orderId: "MC 123301978872998",
                deliveryDateFrom: "2024-12-17T12:00:00.000Z", // Tomorrow - Fixed date for testing
                branchAddress: {
                    street: "No. 201, High Level Road",
                    area: "Nugegoda",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10250"
                },
                packageDTOS: [
                    {
                        description: "Electronics Package",
                        packageQty: { parsedValue: 180 },
                        transportItemDTOS: [
                            {
                                product: { name: "Mobile Phones" },
                                totalItemQty: { parsedValue: 100 }
                            },
                            {
                                product: { name: "Headphones" },
                                totalItemQty: { parsedValue: 80 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 5, 
                name: "Maharagama Branch", 
                branchName: "Maharagama Branch", 
                packageQty: 95, 
                itemCount: 95, 
                shift: "night",
                orderId: "MC 123301978872999",
                branchAddress: {
                    street: "No. 45, Maharagama Road",
                    area: "Maharagama",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10280"
                },
                packageDTOS: [
                    {
                        description: "Stationery Package",
                        packageQty: { parsedValue: 95 },
                        transportItemDTOS: [
                            {
                                product: { name: "Notebooks" },
                                totalItemQty: { parsedValue: 55 }
                            },
                            {
                                product: { name: "Pens" },
                                totalItemQty: { parsedValue: 40 }
                            }
                        ]
                    }
                ]
            }
        ],
        // Keep branches for backward compatibility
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
        locationName: "Colombo West",
        locationId: 2,
        transportOrderDTOS: [
            { 
                id: 6, 
                name: "Negombo Branch", 
                branchName: "Negombo Branch", 
                packageQty: 180, 
                itemCount: 180, 
                shift: "day",
                orderId: "MC 123301978873000",
                branchAddress: {
                    street: "No. 123, Main Street",
                    area: "Negombo",
                    city: "Negombo",
                    state: "Western Province",
                    postalCode: "11500"
                },
                packageDTOS: [
                    {
                        description: "Seafood Package",
                        packageQty: { parsedValue: 180 },
                        transportItemDTOS: [
                            {
                                product: { name: "Fresh Fish" },
                                totalItemQty: { parsedValue: 100 }
                            },
                            {
                                product: { name: "Prawns" },
                                totalItemQty: { parsedValue: 80 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 7, 
                name: "Ja-Ela Branch", 
                branchName: "Ja-Ela Branch", 
                packageQty: 90, 
                itemCount: 90, 
                shift: "night",
                orderId: "MC 123301978872992",
                branchAddress: {
                    street: "No. 123, Negombo Road",
                    area: "Ja-Ela",
                    city: "Ja-Ela",
                    state: "Western Province",
                    postalCode: "11350"
                },
                packageDTOS: [
                    {
                        description: "Bakery Items Package",
                        packageQty: { parsedValue: 90 },
                        transportItemDTOS: [
                            {
                                product: { name: "Bread Loaves" },
                                totalItemQty: { parsedValue: 50 }
                            },
                            {
                                product: { name: "Pastries" },
                                totalItemQty: { parsedValue: 40 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 8, 
                name: "Wattala Branch", 
                branchName: "Wattala Branch", 
                packageQty: 250, 
                itemCount: 250, 
                shift: "day",
                orderId: "MC 123301978873001",
                branchAddress: {
                    street: "No. 67, Negombo Road",
                    area: "Wattala",
                    city: "Wattala",
                    state: "Western Province",
                    postalCode: "11300"
                },
                packageDTOS: [
                    {
                        description: "Textiles Package",
                        packageQty: { parsedValue: 250 },
                        transportItemDTOS: [
                            {
                                product: { name: "Cotton Shirts" },
                                totalItemQty: { parsedValue: 150 }
                            },
                            {
                                product: { name: "Denim Jeans" },
                                totalItemQty: { parsedValue: 100 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 9, 
                name: "Kelaniya Branch", 
                branchName: "Kelaniya Branch", 
                packageQty: 160, 
                itemCount: 160, 
                shift: "night",
                orderId: "MC 123301978873002",
                branchAddress: {
                    street: "No. 89, Kandy Road",
                    area: "Kelaniya",
                    city: "Kelaniya",
                    state: "Western Province",
                    postalCode: "11600"
                },
                packageDTOS: [
                    {
                        description: "Books Package",
                        packageQty: { parsedValue: 160 },
                        transportItemDTOS: [
                            {
                                product: { name: "Educational Books" },
                                totalItemQty: { parsedValue: 90 }
                            },
                            {
                                product: { name: "Novels" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 10, 
                name: "Peliyagoda Branch", 
                branchName: "Peliyagoda Branch", 
                packageQty: 140, 
                itemCount: 140, 
                shift: "day",
                orderId: "MC 123301978873003",
                branchAddress: {
                    street: "No. 234, Kandy Road",
                    area: "Peliyagoda",
                    city: "Kelaniya",
                    state: "Western Province",
                    postalCode: "11300"
                },
                packageDTOS: [
                    {
                        description: "Hardware Package",
                        packageQty: { parsedValue: 140 },
                        transportItemDTOS: [
                            {
                                product: { name: "Screws" },
                                totalItemQty: { parsedValue: 80 }
                            },
                            {
                                product: { name: "Nails" },
                                totalItemQty: { parsedValue: 60 }
                            }
                        ]
                    }
                ]
            }
        ],
        // Keep branches for backward compatibility
        branches: [
            { id: 6, name: "Negombo Branch", itemCount: 180, shift: "day" },
            { id: 7, name: "Ja-Ela Branch", itemCount: 90, shift: "night" },
            { id: 8, name: "Wattala Branch", itemCount: 250, shift: "day" },
            { id: 9, name: "Kelaniya Branch", itemCount: 160, shift: "night" },
            { id: 10, name: "Peliyagoda Branch", itemCount: 140, shift: "day" }
        ]
    },
    // Continue with similar detailed structure for remaining outlets...
    {
        id: 3,
        name: "Colombo North",
        locationName: "Colombo North",
        locationId: 3,
        transportOrderDTOS: [
            { 
                id: 11, 
                name: "Kiribathgoda Branch", 
                branchName: "Kiribathgoda Branch", 
                packageQty: 220, 
                itemCount: 220, 
                shift: "night",
                orderId: "MC 123301978873004",
                branchAddress: {
                    street: "No. 45, Kandy Road",
                    area: "Kiribathgoda",
                    city: "Kelaniya",
                    state: "Western Province",
                    postalCode: "11600"
                },
                packageDTOS: [
                    {
                        description: "Pharmaceuticals Package",
                        packageQty: { parsedValue: 220 },
                        transportItemDTOS: [
                            {
                                product: { name: "Pain Relievers" },
                                totalItemQty: { parsedValue: 120 }
                            },
                            {
                                product: { name: "Vitamins" },
                                totalItemQty: { parsedValue: 100 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 12, 
                name: "Gampaha Branch", 
                branchName: "Gampaha Branch", 
                packageQty: 310, 
                itemCount: 310, 
                shift: "day",
                orderId: "MC 123301978872993",
                branchAddress: {
                    street: "No. 67, Main Street",
                    area: "Gampaha Town",
                    city: "Gampaha",
                    state: "Western Province",
                    postalCode: "11000"
                },
                packageDTOS: [
                    {
                        description: "Frozen Foods Package",
                        packageQty: { parsedValue: 150 },
                        transportItemDTOS: [
                            {
                                product: { name: "Frozen Fish" },
                                totalItemQty: { parsedValue: 80 }
                            },
                            {
                                product: { name: "Frozen Chicken" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    },
                    {
                        description: "Canned Goods Package",
                        packageQty: { parsedValue: 160 },
                        transportItemDTOS: [
                            {
                                product: { name: "Canned Beans" },
                                totalItemQty: { parsedValue: 90 }
                            },
                            {
                                product: { name: "Canned Tomatoes" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 13, 
                name: "Ragama Branch", 
                branchName: "Ragama Branch", 
                packageQty: 130, 
                itemCount: 130, 
                shift: "day",
                orderId: "MC 123301978873005",
                branchAddress: {
                    street: "No. 78, Station Road",
                    area: "Ragama",
                    city: "Gampaha",
                    state: "Western Province",
                    postalCode: "11010"
                },
                packageDTOS: [
                    {
                        description: "Sports Equipment Package",
                        packageQty: { parsedValue: 130 },
                        transportItemDTOS: [
                            {
                                product: { name: "Cricket Bats" },
                                totalItemQty: { parsedValue: 70 }
                            },
                            {
                                product: { name: "Tennis Balls" },
                                totalItemQty: { parsedValue: 60 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 14, 
                name: "Mirigama Branch", 
                branchName: "Mirigama Branch", 
                packageQty: 175, 
                itemCount: 175, 
                shift: "night",
                orderId: "MC 123301978873006",
                branchAddress: {
                    street: "No. 123, Colombo Road",
                    area: "Mirigama",
                    city: "Gampaha",
                    state: "Western Province",
                    postalCode: "11200"
                },
                packageDTOS: [
                    {
                        description: "Garden Supplies Package",
                        packageQty: { parsedValue: 175 },
                        transportItemDTOS: [
                            {
                                product: { name: "Fertilizers" },
                                totalItemQty: { parsedValue: 100 }
                            },
                            {
                                product: { name: "Seeds" },
                                totalItemQty: { parsedValue: 75 }
                            }
                        ]
                    }
                ]
            }
        ],
        // Keep branches for backward compatibility
        branches: [
            { id: 11, name: "Kiribathgoda Branch", itemCount: 220, shift: "night" },
            { id: 12, name: "Gampaha Branch", itemCount: 310, shift: "day" },
            { id: 13, name: "Ragama Branch", itemCount: 130, shift: "day" },
            { id: 14, name: "Mirigama Branch", itemCount: 175, shift: "night" }
        ]
    },
    // Add remaining outlets with similar detailed structure...
    {
        id: 4,
        name: "Colombo East",
        locationName: "Colombo East",
        locationId: 4,
        transportOrderDTOS: [
            { 
                id: 15, 
                name: "Kottawa Branch", 
                branchName: "Kottawa Branch", 
                packageQty: 190, 
                itemCount: 190, 
                shift: "day",
                orderId: "MC 123301978873007",
                branchAddress: {
                    street: "No. 56, High Level Road",
                    area: "Kottawa",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10230"
                },
                packageDTOS: [
                    {
                        description: "Automotive Parts Package",
                        packageQty: { parsedValue: 190 },
                        transportItemDTOS: [
                            {
                                product: { name: "Car Batteries" },
                                totalItemQty: { parsedValue: 100 }
                            },
                            {
                                product: { name: "Brake Pads" },
                                totalItemQty: { parsedValue: 90 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 16, 
                name: "Battaramulla Branch", 
                branchName: "Battaramulla Branch", 
                packageQty: 155, 
                itemCount: 155, 
                shift: "day",
                orderId: "MC 123301978872994",
                branchAddress: {
                    street: "No. 89, Parliament Road",
                    area: "Battaramulla",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10120"
                },
                packageDTOS: [
                    {
                        description: "Beverages Package",
                        packageQty: { parsedValue: 155 },
                        transportItemDTOS: [
                            {
                                product: { name: "Soft Drinks" },
                                totalItemQty: { parsedValue: 85 }
                            },
                            {
                                product: { name: "Fruit Juices" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 17, 
                name: "Rajagiriya Branch", 
                branchName: "Rajagiriya Branch", 
                packageQty: 125, 
                itemCount: 125, 
                shift: "night",
                orderId: "MC 123301978873008",
                branchAddress: {
                    street: "No. 234, Nawala Road",
                    area: "Rajagiriya",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10100"
                },
                packageDTOS: [
                    {
                        description: "Beauty Products Package",
                        packageQty: { parsedValue: 125 },
                        transportItemDTOS: [
                            {
                                product: { name: "Skincare Creams" },
                                totalItemQty: { parsedValue: 70 }
                            },
                            {
                                product: { name: "Shampoos" },
                                totalItemQty: { parsedValue: 55 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 18, 
                name: "Thalawathugoda Branch", 
                branchName: "Thalawathugoda Branch", 
                packageQty: 210, 
                itemCount: 210, 
                shift: "day",
                orderId: "MC 123301978873009",
                branchAddress: {
                    street: "No. 67, Pannipitiya Road",
                    area: "Thalawathugoda",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10230"
                },
                packageDTOS: [
                    {
                        description: "Office Supplies Package",
                        packageQty: { parsedValue: 210 },
                        transportItemDTOS: [
                            {
                                product: { name: "Office Chairs" },
                                totalItemQty: { parsedValue: 120 }
                            },
                            {
                                product: { name: "Desk Lamps" },
                                totalItemQty: { parsedValue: 90 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 19, 
                name: "Malabe Branch", 
                branchName: "Malabe Branch", 
                packageQty: 240, 
                itemCount: 240, 
                shift: "night",
                orderId: "MC 123301978873010",
                branchAddress: {
                    street: "No. 123, Kaduwela Road",
                    area: "Malabe",
                    city: "Sri Jayawardenepura Kotte",
                    state: "Western Province",
                    postalCode: "10115"
                },
                packageDTOS: [
                    {
                        description: "Kitchenware Package",
                        packageQty: { parsedValue: 240 },
                        transportItemDTOS: [
                            {
                                product: { name: "Cooking Pots" },
                                totalItemQty: { parsedValue: 140 }
                            },
                            {
                                product: { name: "Cutlery Sets" },
                                totalItemQty: { parsedValue: 100 }
                            }
                        ]
                    }
                ]
            }
        ],
        // Keep branches for backward compatibility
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
        locationName: "Kandy Region",
        locationId: 5,
        transportOrderDTOS: [
            { 
                id: 20, 
                name: "Kandy City Branch", 
                branchName: "Kandy City Branch", 
                packageQty: 280, 
                itemCount: 280, 
                shift: "day",
                orderId: "MC 123301978873011",
                branchAddress: {
                    street: "No. 45, Dalada Veediya",
                    area: "Kandy City",
                    city: "Kandy",
                    state: "Central Province",
                    postalCode: "20000"
                },
                packageDTOS: [
                    {
                        description: "Traditional Crafts Package",
                        packageQty: { parsedValue: 280 },
                        transportItemDTOS: [
                            {
                                product: { name: "Wood Carvings" },
                                totalItemQty: { parsedValue: 150 }
                            },
                            {
                                product: { name: "Batik Clothing" },
                                totalItemQty: { parsedValue: 130 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 21, 
                name: "Peradeniya Branch", 
                branchName: "Peradeniya Branch", 
                packageQty: 165, 
                itemCount: 165, 
                shift: "night",
                orderId: "MC 123301978873012",
                branchAddress: {
                    street: "No. 123, Kandy Road",
                    area: "Peradeniya",
                    city: "Kandy",
                    state: "Central Province",
                    postalCode: "20400"
                },
                packageDTOS: [
                    {
                        description: "Educational Materials Package",
                        packageQty: { parsedValue: 165 },
                        transportItemDTOS: [
                            {
                                product: { name: "Laboratory Equipment" },
                                totalItemQty: { parsedValue: 90 }
                            },
                            {
                                product: { name: "Reference Books" },
                                totalItemQty: { parsedValue: 75 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 22, 
                name: "Katugastota Branch", 
                branchName: "Katugastota Branch", 
                packageQty: 145, 
                itemCount: 145, 
                shift: "night",
                orderId: "MC 123301978872995",
                branchAddress: {
                    street: "No. 234, Kandy Road",
                    area: "Katugastota",
                    city: "Kandy",
                    state: "Central Province",
                    postalCode: "20800"
                },
                packageDTOS: [
                    {
                        description: "Snacks Package",
                        packageQty: { parsedValue: 145 },
                        transportItemDTOS: [
                            {
                                product: { name: "Potato Chips" },
                                totalItemQty: { parsedValue: 75 }
                            },
                            {
                                product: { name: "Biscuits" },
                                totalItemQty: { parsedValue: 70 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 23, 
                name: "Gampola Branch", 
                branchName: "Gampola Branch", 
                packageQty: 200, 
                itemCount: 200, 
                shift: "day",
                orderId: "MC 123301978873013",
                branchAddress: {
                    street: "No. 67, Colombo Road",
                    area: "Gampola",
                    city: "Kandy",
                    state: "Central Province",
                    postalCode: "20500"
                },
                packageDTOS: [
                    {
                        description: "Tea Products Package",
                        packageQty: { parsedValue: 200 },
                        transportItemDTOS: [
                            {
                                product: { name: "Ceylon Black Tea" },
                                totalItemQty: { parsedValue: 120 }
                            },
                            {
                                product: { name: "Green Tea" },
                                totalItemQty: { parsedValue: 80 }
                            }
                        ]
                    }
                ]
            }
        ],
        // Keep branches for backward compatibility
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
        locationName: "Galle Region",
        locationId: 6,
        transportOrderDTOS: [
            { 
                id: 24, 
                name: "Galle Fort Branch", 
                branchName: "Galle Fort Branch", 
                packageQty: 225, 
                itemCount: 225, 
                shift: "day",
                orderId: "MC 123301978873014",
                branchAddress: {
                    street: "No. 89, Dutch Hospital Street",
                    area: "Galle Fort",
                    city: "Galle",
                    state: "Southern Province",
                    postalCode: "80000"
                },
                packageDTOS: [
                    {
                        description: "Tourist Souvenirs Package",
                        packageQty: { parsedValue: 225 },
                        transportItemDTOS: [
                            {
                                product: { name: "Ceylon Gems" },
                                totalItemQty: { parsedValue: 125 }
                            },
                            {
                                product: { name: "Lace Products" },
                                totalItemQty: { parsedValue: 100 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 25, 
                name: "Hikkaduwa Branch", 
                branchName: "Hikkaduwa Branch", 
                packageQty: 185, 
                itemCount: 185, 
                shift: "day",
                orderId: "MC 123301978873015",
                branchAddress: {
                    street: "No. 234, Galle Road",
                    area: "Hikkaduwa",
                    city: "Galle",
                    state: "Southern Province",
                    postalCode: "80240"
                },
                packageDTOS: [
                    {
                        description: "Beach Accessories Package",
                        packageQty: { parsedValue: 185 },
                        transportItemDTOS: [
                            {
                                product: { name: "Beach Umbrellas" },
                                totalItemQty: { parsedValue: 100 }
                            },
                            {
                                product: { name: "Surfboards" },
                                totalItemQty: { parsedValue: 85 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 26, 
                name: "Ambalangoda Branch", 
                branchName: "Ambalangoda Branch", 
                packageQty: 110, 
                itemCount: 110, 
                shift: "night",
                orderId: "MC 123301978873016",
                branchAddress: {
                    street: "No. 45, Colombo Road",
                    area: "Ambalangoda",
                    city: "Galle",
                    state: "Southern Province",
                    postalCode: "80300"
                },
                packageDTOS: [
                    {
                        description: "Traditional Masks Package",
                        packageQty: { parsedValue: 110 },
                        transportItemDTOS: [
                            {
                                product: { name: "Devil Masks" },
                                totalItemQty: { parsedValue: 60 }
                            },
                            {
                                product: { name: "Cultural Masks" },
                                totalItemQty: { parsedValue: 50 }
                            }
                        ]
                    }
                ]
            },
            { 
                id: 27, 
                name: "Bentota Branch", 
                branchName: "Bentota Branch", 
                packageQty: 135, 
                itemCount: 135, 
                shift: "night",
                orderId: "MC 123301978873017",
                branchAddress: {
                    street: "No. 123, Galle Road",
                    area: "Bentota",
                    city: "Galle",
                    state: "Southern Province",
                    postalCode: "80500"
                },
                packageDTOS: [
                    {
                        description: "Water Sports Equipment Package",
                        packageQty: { parsedValue: 135 },
                        transportItemDTOS: [
                            {
                                product: { name: "Life Jackets" },
                                totalItemQty: { parsedValue: 75 }
                            },
                            {
                                product: { name: "Snorkeling Gear" },
                                totalItemQty: { parsedValue: 60 }
                            }
                        ]
                    }
                ]
            }
        ],
        // Keep branches for backward compatibility
        branches: [
            { id: 24, name: "Galle Fort Branch", itemCount: 225, shift: "day" },
            { id: 25, name: "Hikkaduwa Branch", itemCount: 185, shift: "day" },
            { id: 26, name: "Ambalangoda Branch", itemCount: 110, shift: "night" },
            { id: 27, name: "Bentota Branch", itemCount: 135, shift: "night" }
        ]
    }
];
