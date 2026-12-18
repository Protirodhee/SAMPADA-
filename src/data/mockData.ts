import { PublicAsset, DemandZone, ActivityNotification, RecallScenario, AllocationRecord, ReallocationHistoryItem } from '../types';
export const INITIAL_ASSETS: PublicAsset[] = [
  {
    "id": "ASSET-IND-01",
    "name": "Govt. Senior Secondary School Computer Lab",
    "type": "Computer Lab",
    "department": "Department of School Education & Literacy",
    "location": "Sector 4, Malviya Nagar, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 298,
      "y": 308,
      "lat": 26.8524,
      "lng": 75.8153
    },
    "capacity": 45,
    "areaSqFt": 1600,
    "status": "Occupied",
    "idleScore": 31,
    "utilizationScore": 69,
    "annualMaintenanceCost": 320000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 42,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 20,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 60,
      "helipadAccessible": false,
      "waterStorageLiters": 3000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 02:30 PM",
      "predictedIdleHoursNext48h": 14,
      "confidenceScore": 0.92
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 65
      },
      {
        "day": "Tue",
        "utilization": 72
      },
      {
        "day": "Wed",
        "utilization": 68
      },
      {
        "day": "Thu",
        "utilization": 74
      },
      {
        "day": "Fri",
        "utilization": 70
      },
      {
        "day": "Sat",
        "utilization": 55
      },
      {
        "day": "Sun",
        "utilization": 20
      }
    ],
    "contactOfficer": {
      "name": "Rakesh Sharma",
      "designation": "Vice Principal & IT Coordinator",
      "phone": "+91 94140 18234"
    },
    "imageUrl": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Ideal for afternoon PMKVY vocational digital literacy cohorts after standard school instructional hours."
  },
  {
    "id": "ASSET-IND-02",
    "name": "District Community Multi-Purpose Hall",
    "type": "Community Hall",
    "department": "Municipal Corporation & District Administration",
    "location": "Collectorate Circle, Bani Park, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 292,
      "y": 302,
      "lat": 26.9248,
      "lng": 75.7952
    },
    "capacity": 180,
    "areaSqFt": 4200,
    "status": "Occupied",
    "idleScore": 24,
    "utilizationScore": 76,
    "annualMaintenanceCost": 480000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 60,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 300,
      "helipadAccessible": false,
      "waterStorageLiters": 15000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 03:30 PM",
      "predictedIdleHoursNext48h": 12,
      "confidenceScore": 0.88
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 80
      },
      {
        "day": "Tue",
        "utilization": 85
      },
      {
        "day": "Wed",
        "utilization": 78
      },
      {
        "day": "Thu",
        "utilization": 82
      },
      {
        "day": "Fri",
        "utilization": 75
      },
      {
        "day": "Sat",
        "utilization": 60
      },
      {
        "day": "Sun",
        "utilization": 40
      }
    ],
    "contactOfficer": {
      "name": "Suresh Meena",
      "designation": "Estate Officer, Municipal Corp",
      "phone": "+91 98290 34112"
    },
    "imageUrl": "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High civic utility venue. Frequently requested for inter-departmental statutory training and election drills."
  },
  {
    "id": "ASSET-IND-08",
    "name": "District Youth Resource & Skill Training Centre",
    "type": "Training Centre",
    "department": "Department of Skill Development & Livelihoods",
    "location": "Sector 7, Mansarovar, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 288,
      "y": 314,
      "lat": 26.8621,
      "lng": 75.7642
    },
    "capacity": 65,
    "areaSqFt": 2200,
    "status": "Idle",
    "idleScore": 78,
    "utilizationScore": 22,
    "annualMaintenanceCost": 290000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 30,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 25,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 80,
      "helipadAccessible": false,
      "waterStorageLiters": 4000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 36,
      "confidenceScore": 0.95
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 25
      },
      {
        "day": "Tue",
        "utilization": 30
      },
      {
        "day": "Wed",
        "utilization": 20
      },
      {
        "day": "Thu",
        "utilization": 22
      },
      {
        "day": "Fri",
        "utilization": 18
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Priyanka Verma",
      "designation": "Assistant Director, Skill Mission",
      "phone": "+91 94133 90812"
    },
    "imageUrl": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High priority activation candidate. Can host youth entrepreneurship workshops and digital skills training immediately."
  },
  {
    "id": "ASSET-IND-10",
    "name": "Sanganer Gram Panchayat Community Hall",
    "type": "Community Hall",
    "department": "Panchayati Raj & Rural Development",
    "location": "Main Road, Sanganer, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 295,
      "y": 318,
      "lat": 26.8189,
      "lng": 75.7745
    },
    "capacity": 120,
    "areaSqFt": 3100,
    "status": "Idle",
    "idleScore": 81,
    "utilizationScore": 19,
    "annualMaintenanceCost": 260000,
    "facilities": {
      "electricity": true,
      "internet": false,
      "computers": 0,
      "projector": false,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 35,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 180,
      "helipadAccessible": false,
      "waterStorageLiters": 8000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 38,
      "confidenceScore": 0.94
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 15
      },
      {
        "day": "Tue",
        "utilization": 20
      },
      {
        "day": "Wed",
        "utilization": 18
      },
      {
        "day": "Thu",
        "utilization": 22
      },
      {
        "day": "Fri",
        "utilization": 15
      },
      {
        "day": "Sat",
        "utilization": 10
      },
      {
        "day": "Sun",
        "utilization": 5
      }
    ],
    "contactOfficer": {
      "name": "Mahesh Choudhary",
      "designation": "Gram Vikas Adhikari",
      "phone": "+91 98288 77610"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Spacious community hall with under-utilized daytime hours; prime secondary alternative for displaced civic gatherings."
  },
  {
    "id": "ASSET-IND-11",
    "name": "Sub-Divisional Emergency Disaster Shelter",
    "type": "Community Hall",
    "department": "District Disaster Management Authority",
    "location": "Amer Bypass Road, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 302,
      "y": 296,
      "lat": 26.9855,
      "lng": 75.8512
    },
    "capacity": 280,
    "areaSqFt": 7500,
    "status": "Emergency Reserved",
    "idleScore": 88,
    "utilizationScore": 12,
    "annualMaintenanceCost": 520000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 5,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 80,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 500,
      "helipadAccessible": true,
      "waterStorageLiters": 25000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Reserved Standby",
      "predictedIdleHoursNext48h": 44,
      "confidenceScore": 0.98
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 10
      },
      {
        "day": "Tue",
        "utilization": 12
      },
      {
        "day": "Wed",
        "utilization": 15
      },
      {
        "day": "Thu",
        "utilization": 10
      },
      {
        "day": "Fri",
        "utilization": 14
      },
      {
        "day": "Sat",
        "utilization": 10
      },
      {
        "day": "Sun",
        "utilization": 8
      }
    ],
    "contactOfficer": {
      "name": "Col. V. P. Singh (Retd.)",
      "designation": "Disaster Response Nodal Officer",
      "phone": "+91 94141 55201"
    },
    "imageUrl": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Statutory relief shelter. Dual-use for low-impact training allowed strictly under instant-recall guardrails."
  },
  {
    "id": "ASSET-IND-12",
    "name": "Vidhyadhar Nagar Municipal Multi-Purpose Hall",
    "type": "Community Hall",
    "department": "Municipal Corporation Jaipur Heritage",
    "location": "Sector 2, Vidhyadhar Nagar, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 290,
      "y": 298,
      "lat": 26.9642,
      "lng": 75.7821
    },
    "capacity": 90,
    "areaSqFt": 2400,
    "status": "Occupied",
    "idleScore": 37,
    "utilizationScore": 63,
    "annualMaintenanceCost": 280000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 30,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 140,
      "helipadAccessible": false,
      "waterStorageLiters": 6000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 01:30 PM",
      "predictedIdleHoursNext48h": 16,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 70
      },
      {
        "day": "Tue",
        "utilization": 65
      },
      {
        "day": "Wed",
        "utilization": 72
      },
      {
        "day": "Thu",
        "utilization": 60
      },
      {
        "day": "Fri",
        "utilization": 65
      },
      {
        "day": "Sat",
        "utilization": 45
      },
      {
        "day": "Sun",
        "utilization": 30
      }
    ],
    "contactOfficer": {
      "name": "Kavita Rathore",
      "designation": "Zonal Revenue Superintendent",
      "phone": "+91 94142 88419"
    },
    "imageUrl": "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Moderate-capacity urban hall with active community demand; well-suited for neighborhood health camps."
  },
  {
    "id": "ASSET-IND-13",
    "name": "Civil Lines Administrative Conference Chamber",
    "type": "Government Office",
    "department": "General Administration Department",
    "location": "Civil Lines Administrative Complex, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 294,
      "y": 305,
      "lat": 26.9078,
      "lng": 75.7891
    },
    "capacity": 40,
    "areaSqFt": 1200,
    "status": "Active",
    "idleScore": 42,
    "utilizationScore": 58,
    "annualMaintenanceCost": 220000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 2,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 20,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 50,
      "helipadAccessible": false,
      "waterStorageLiters": 3000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 04:00 PM",
      "predictedIdleHoursNext48h": 18,
      "confidenceScore": 0.91
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 60
      },
      {
        "day": "Tue",
        "utilization": 55
      },
      {
        "day": "Wed",
        "utilization": 62
      },
      {
        "day": "Thu",
        "utilization": 58
      },
      {
        "day": "Fri",
        "utilization": 64
      },
      {
        "day": "Sat",
        "utilization": 30
      },
      {
        "day": "Sun",
        "utilization": 10
      }
    ],
    "contactOfficer": {
      "name": "Ashok Gehlot",
      "designation": "Administrative Officer, Secretariat",
      "phone": "+91 94140 99120"
    },
    "imageUrl": "https://images.unsplash.com/photo-1431540015161-0bf868a2d407?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Ideal venue for small inter-agency taskforce meetings and sub-divisional administrative briefings."
  },
  {
    "id": "ASSET-IND-14",
    "name": "Govt. Girls Senior Secondary School Seminar Hall",
    "type": "Government School",
    "department": "Department of School Education",
    "location": "Jhotwara Road, Jaipur",
    "district": "Jaipur",
    "state": "Rajasthan",
    "coordinates": {
      "x": 286,
      "y": 301,
      "lat": 26.9412,
      "lng": 75.7534
    },
    "capacity": 75,
    "areaSqFt": 2000,
    "status": "Idle",
    "idleScore": 72,
    "utilizationScore": 28,
    "annualMaintenanceCost": 240000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 10,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 15,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 120,
      "helipadAccessible": false,
      "waterStorageLiters": 5000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 32,
      "confidenceScore": 0.9
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 30
      },
      {
        "day": "Tue",
        "utilization": 35
      },
      {
        "day": "Wed",
        "utilization": 28
      },
      {
        "day": "Thu",
        "utilization": 25
      },
      {
        "day": "Fri",
        "utilization": 30
      },
      {
        "day": "Sat",
        "utilization": 20
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Sunita Kalla",
      "designation": "Principal",
      "phone": "+91 94143 72109"
    },
    "imageUrl": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Available during evening slots (after 3:00 PM) for women SHG meetings and local adult literacy classes."
  },
  {
    "id": "ASSET-IND-05",
    "name": "Municipal Reading Room & Digital Study Centre",
    "type": "Library",
    "department": "Municipal Corporation of Delhi (MCD)",
    "location": "Pusa Road, Karol Bagh, Central Delhi",
    "district": "Delhi",
    "state": "Delhi",
    "coordinates": {
      "x": 368,
      "y": 238,
      "lat": 28.6448,
      "lng": 77.1895
    },
    "capacity": 60,
    "areaSqFt": 2100,
    "status": "Occupied",
    "idleScore": 22,
    "utilizationScore": 78,
    "annualMaintenanceCost": 360000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 25,
      "projector": false,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 10,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 75,
      "helipadAccessible": false,
      "waterStorageLiters": 3500
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 01:30 PM",
      "predictedIdleHoursNext48h": 10,
      "confidenceScore": 0.94
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 82
      },
      {
        "day": "Tue",
        "utilization": 80
      },
      {
        "day": "Wed",
        "utilization": 85
      },
      {
        "day": "Thu",
        "utilization": 80
      },
      {
        "day": "Fri",
        "utilization": 78
      },
      {
        "day": "Sat",
        "utilization": 75
      },
      {
        "day": "Sun",
        "utilization": 60
      }
    ],
    "contactOfficer": {
      "name": "Anil Aggarwal",
      "designation": "Chief Librarian, Central Zone",
      "phone": "+91 98112 45890"
    },
    "imageUrl": "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Heavily utilized public study facility; evening exam prep batches run with 95% seat occupancy."
  },
  {
    "id": "ASSET-IND-15",
    "name": "Govt. Boys Senior Secondary School Science Hall",
    "type": "Government School",
    "department": "Directorate of Education, GNCTD",
    "location": "Sector 6, Dwarka, South West Delhi",
    "district": "Delhi",
    "state": "Delhi",
    "coordinates": {
      "x": 362,
      "y": 246,
      "lat": 28.5912,
      "lng": 77.0624
    },
    "capacity": 70,
    "areaSqFt": 2500,
    "status": "Occupied",
    "idleScore": 34,
    "utilizationScore": 66,
    "annualMaintenanceCost": 310000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 15,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 30,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 120,
      "helipadAccessible": false,
      "waterStorageLiters": 6000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 03:30 PM",
      "predictedIdleHoursNext48h": 15,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 70
      },
      {
        "day": "Tue",
        "utilization": 75
      },
      {
        "day": "Wed",
        "utilization": 68
      },
      {
        "day": "Thu",
        "utilization": 72
      },
      {
        "day": "Fri",
        "utilization": 65
      },
      {
        "day": "Sat",
        "utilization": 50
      },
      {
        "day": "Sun",
        "utilization": 20
      }
    ],
    "contactOfficer": {
      "name": "Rajiv Tyagi",
      "designation": "Vice Principal",
      "phone": "+91 98104 22910"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Equipped with modern projection and science displays; excellent venue for teacher master training."
  },
  {
    "id": "ASSET-IND-16",
    "name": "Rohini Community Welfare Hall",
    "type": "Community Hall",
    "department": "Delhi Urban Shelter Improvement Board (DUSIB)",
    "location": "Sector 9, Rohini, North West Delhi",
    "district": "Delhi",
    "state": "Delhi",
    "coordinates": {
      "x": 365,
      "y": 232,
      "lat": 28.7123,
      "lng": 77.1234
    },
    "capacity": 160,
    "areaSqFt": 4000,
    "status": "Idle",
    "idleScore": 68,
    "utilizationScore": 32,
    "annualMaintenanceCost": 410000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 45,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 280,
      "helipadAccessible": false,
      "waterStorageLiters": 14000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 30,
      "confidenceScore": 0.91
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 35
      },
      {
        "day": "Tue",
        "utilization": 40
      },
      {
        "day": "Wed",
        "utilization": 30
      },
      {
        "day": "Thu",
        "utilization": 32
      },
      {
        "day": "Fri",
        "utilization": 38
      },
      {
        "day": "Sat",
        "utilization": 45
      },
      {
        "day": "Sun",
        "utilization": 20
      }
    ],
    "contactOfficer": {
      "name": "Virender Sehgal",
      "designation": "Executive Engineer, DUSIB",
      "phone": "+91 98681 12044"
    },
    "imageUrl": "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High capacity civic venue with wheelchair ramp. Recommended for mass vaccination and health drives."
  },
  {
    "id": "ASSET-IND-17",
    "name": "Sub-Divisional Health Training Annex",
    "type": "Healthcare Facility",
    "department": "Directorate General of Health Services",
    "location": "Saket District Centre, South Delhi",
    "district": "Delhi",
    "state": "Delhi",
    "coordinates": {
      "x": 372,
      "y": 248,
      "lat": 28.5245,
      "lng": 77.2065
    },
    "capacity": 35,
    "areaSqFt": 1100,
    "status": "Active",
    "idleScore": 41,
    "utilizationScore": 59,
    "annualMaintenanceCost": 250000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 5,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 15,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 50,
      "helipadAccessible": false,
      "waterStorageLiters": 4000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 03:00 PM",
      "predictedIdleHoursNext48h": 18,
      "confidenceScore": 0.88
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 60
      },
      {
        "day": "Tue",
        "utilization": 65
      },
      {
        "day": "Wed",
        "utilization": 58
      },
      {
        "day": "Thu",
        "utilization": 62
      },
      {
        "day": "Fri",
        "utilization": 60
      },
      {
        "day": "Sat",
        "utilization": 30
      },
      {
        "day": "Sun",
        "utilization": 10
      }
    ],
    "contactOfficer": {
      "name": "Dr. Meenakshi Sundaram",
      "designation": "Sub-Divisional Medical Officer",
      "phone": "+91 98188 44021"
    },
    "imageUrl": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Specialized health training facility; certified for paramedical and community health worker upskilling."
  },
  {
    "id": "ASSET-IND-18",
    "name": "Municipal Corporation Zonal Meeting Hall",
    "type": "Government Office",
    "department": "MCD East Delhi Administrative Zone",
    "location": "Vikas Marg, Laxmi Nagar, East Delhi",
    "district": "Delhi",
    "state": "Delhi",
    "coordinates": {
      "x": 378,
      "y": 240,
      "lat": 28.6312,
      "lng": 77.2789
    },
    "capacity": 85,
    "areaSqFt": 2200,
    "status": "Idle",
    "idleScore": 64,
    "utilizationScore": 36,
    "annualMaintenanceCost": 340000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 6,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 25,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 120,
      "helipadAccessible": false,
      "waterStorageLiters": 5500
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 28,
      "confidenceScore": 0.9
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 40
      },
      {
        "day": "Tue",
        "utilization": 45
      },
      {
        "day": "Wed",
        "utilization": 38
      },
      {
        "day": "Thu",
        "utilization": 35
      },
      {
        "day": "Fri",
        "utilization": 42
      },
      {
        "day": "Sat",
        "utilization": 20
      },
      {
        "day": "Sun",
        "utilization": 10
      }
    ],
    "contactOfficer": {
      "name": "Pawan Bansal",
      "designation": "Assistant Commissioner (East)",
      "phone": "+91 98110 55198"
    },
    "imageUrl": "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Convenient East Delhi metro connectivity; suitable for civil society workshops and ward committee meetings."
  },
  {
    "id": "ASSET-IND-19",
    "name": "Lodhi Public Library & E-Learning Centre",
    "type": "Library",
    "department": "Department of Art, Culture & Language",
    "location": "Lodhi Estate, New Delhi",
    "district": "Delhi",
    "state": "Delhi",
    "coordinates": {
      "x": 372,
      "y": 242,
      "lat": 28.5919,
      "lng": 77.2214
    },
    "capacity": 75,
    "areaSqFt": 2800,
    "status": "Active",
    "idleScore": 28,
    "utilizationScore": 72,
    "annualMaintenanceCost": 420000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 35,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 40,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 90,
      "helipadAccessible": false,
      "waterStorageLiters": 5000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 04:00 PM",
      "predictedIdleHoursNext48h": 12,
      "confidenceScore": 0.93
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 75
      },
      {
        "day": "Tue",
        "utilization": 80
      },
      {
        "day": "Wed",
        "utilization": 78
      },
      {
        "day": "Thu",
        "utilization": 72
      },
      {
        "day": "Fri",
        "utilization": 70
      },
      {
        "day": "Sat",
        "utilization": 65
      },
      {
        "day": "Sun",
        "utilization": 50
      }
    ],
    "contactOfficer": {
      "name": "Geeta Narayanan",
      "designation": "Senior Librarian",
      "phone": "+91 98101 33201"
    },
    "imageUrl": "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High bandwidth fiber connectivity; excellent venue for open-source digital coding camps."
  },
  {
    "id": "ASSET-IND-20",
    "name": "Okhla Industrial Community Training Centre",
    "type": "Training Centre",
    "department": "Delhi Skill & Entrepreneurship University (DSEU)",
    "location": "Okhla Industrial Area Phase 2, South Delhi",
    "district": "Delhi",
    "state": "Delhi",
    "coordinates": {
      "x": 376,
      "y": 249,
      "lat": 28.5312,
      "lng": 77.2711
    },
    "capacity": 55,
    "areaSqFt": 1800,
    "status": "Idle",
    "idleScore": 76,
    "utilizationScore": 24,
    "annualMaintenanceCost": 270000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 20,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 20,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 70,
      "helipadAccessible": false,
      "waterStorageLiters": 3500
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 34,
      "confidenceScore": 0.92
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 25
      },
      {
        "day": "Tue",
        "utilization": 30
      },
      {
        "day": "Wed",
        "utilization": 22
      },
      {
        "day": "Thu",
        "utilization": 28
      },
      {
        "day": "Fri",
        "utilization": 20
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Harish Khurana",
      "designation": "Industrial Training Officer",
      "phone": "+91 98114 90122"
    },
    "imageUrl": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Prime candidate for manufacturing and CNC design software training cohorts."
  },
  {
    "id": "ASSET-IND-03",
    "name": "Gram Panchayat Bhavan Assembly Hall",
    "type": "Panchayat Bhavan",
    "department": "Panchayat & Rural Development Department",
    "location": "Phanda Block, Sehore Road, Bhopal",
    "district": "Bhopal",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 362,
      "y": 382,
      "lat": 23.2145,
      "lng": 77.3412
    },
    "capacity": 80,
    "areaSqFt": 2800,
    "status": "Idle",
    "idleScore": 84,
    "utilizationScore": 16,
    "annualMaintenanceCost": 220000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 8,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 40,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 120,
      "helipadAccessible": false,
      "waterStorageLiters": 10000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 40,
      "confidenceScore": 0.96
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 20
      },
      {
        "day": "Tue",
        "utilization": 18
      },
      {
        "day": "Wed",
        "utilization": 15
      },
      {
        "day": "Thu",
        "utilization": 20
      },
      {
        "day": "Fri",
        "utilization": 15
      },
      {
        "day": "Sat",
        "utilization": 10
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Dharmendra Patel",
      "designation": "Gram Sachiv, Phanda",
      "phone": "+91 98930 45112"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Heavily underutilized during working weekdays; ideal for farmer producer organization (FPO) sessions."
  },
  {
    "id": "ASSET-IND-21",
    "name": "Arera Colony Municipal Community Hall",
    "type": "Community Hall",
    "department": "Bhopal Municipal Corporation (BMC)",
    "location": "E-4, Arera Colony, Bhopal",
    "district": "Bhopal",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 366,
      "y": 388,
      "lat": 23.2189,
      "lng": 77.4321
    },
    "capacity": 140,
    "areaSqFt": 3800,
    "status": "Occupied",
    "idleScore": 26,
    "utilizationScore": 74,
    "annualMaintenanceCost": 390000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 50,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 250,
      "helipadAccessible": false,
      "waterStorageLiters": 12000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 02:00 PM",
      "predictedIdleHoursNext48h": 14,
      "confidenceScore": 0.9
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 75
      },
      {
        "day": "Tue",
        "utilization": 80
      },
      {
        "day": "Wed",
        "utilization": 70
      },
      {
        "day": "Thu",
        "utilization": 75
      },
      {
        "day": "Fri",
        "utilization": 80
      },
      {
        "day": "Sat",
        "utilization": 60
      },
      {
        "day": "Sun",
        "utilization": 40
      }
    ],
    "contactOfficer": {
      "name": "Manoj Saxena",
      "designation": "Zonal Officer, BMC Zone 8",
      "phone": "+91 94250 81290"
    },
    "imageUrl": "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Centrally located with excellent parking; prime site for municipal health checkups and civic events."
  },
  {
    "id": "ASSET-IND-22",
    "name": "MP Nagar Skill Development Centre",
    "type": "Training Centre",
    "department": "MP State Skill Development Mission",
    "location": "Zone 1, MP Nagar, Bhopal",
    "district": "Bhopal",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 367,
      "y": 384,
      "lat": 23.2332,
      "lng": 77.4328
    },
    "capacity": 45,
    "areaSqFt": 1500,
    "status": "Active",
    "idleScore": 48,
    "utilizationScore": 52,
    "annualMaintenanceCost": 260000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 24,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 15,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 60,
      "helipadAccessible": false,
      "waterStorageLiters": 3000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 03:30 PM",
      "predictedIdleHoursNext48h": 22,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 55
      },
      {
        "day": "Tue",
        "utilization": 60
      },
      {
        "day": "Wed",
        "utilization": 50
      },
      {
        "day": "Thu",
        "utilization": 55
      },
      {
        "day": "Fri",
        "utilization": 50
      },
      {
        "day": "Sat",
        "utilization": 30
      },
      {
        "day": "Sun",
        "utilization": 10
      }
    ],
    "contactOfficer": {
      "name": "Archana Tiwari",
      "designation": "Centre Head, MPSSDEGB",
      "phone": "+91 94251 77312"
    },
    "imageUrl": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Well-equipped for accounting, Tally, and GST filing certification classes."
  },
  {
    "id": "ASSET-IND-23",
    "name": "Govindpura Industrial ITI Computer Lab",
    "type": "Computer Lab",
    "department": "Directorate of Technical Education & Training",
    "location": "Industrial Area, Govindpura, Bhopal",
    "district": "Bhopal",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 370,
      "y": 380,
      "lat": 23.2541,
      "lng": 77.4612
    },
    "capacity": 36,
    "areaSqFt": 1300,
    "status": "Idle",
    "idleScore": 75,
    "utilizationScore": 25,
    "annualMaintenanceCost": 240000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 32,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 20,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 50,
      "helipadAccessible": false,
      "waterStorageLiters": 3000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 36,
      "confidenceScore": 0.93
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 30
      },
      {
        "day": "Tue",
        "utilization": 25
      },
      {
        "day": "Wed",
        "utilization": 28
      },
      {
        "day": "Thu",
        "utilization": 22
      },
      {
        "day": "Fri",
        "utilization": 26
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Vinod Kushwaha",
      "designation": "Training Superintendent",
      "phone": "+91 94252 66109"
    },
    "imageUrl": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Modern computer lab available during late afternoons for youth software certification programs."
  },
  {
    "id": "ASSET-IND-24",
    "name": "Kolar Road Sub-Divisional Health Centre Hall",
    "type": "Healthcare Facility",
    "department": "National Health Mission, MP",
    "location": "Kolar Road, Bhopal",
    "district": "Bhopal",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 364,
      "y": 392,
      "lat": 23.1678,
      "lng": 77.4201
    },
    "capacity": 40,
    "areaSqFt": 1400,
    "status": "Active",
    "idleScore": 45,
    "utilizationScore": 55,
    "annualMaintenanceCost": 270000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 4,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 25,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 70,
      "helipadAccessible": false,
      "waterStorageLiters": 6000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 02:30 PM",
      "predictedIdleHoursNext48h": 20,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 60
      },
      {
        "day": "Tue",
        "utilization": 55
      },
      {
        "day": "Wed",
        "utilization": 58
      },
      {
        "day": "Thu",
        "utilization": 62
      },
      {
        "day": "Fri",
        "utilization": 50
      },
      {
        "day": "Sat",
        "utilization": 30
      },
      {
        "day": "Sun",
        "utilization": 15
      }
    ],
    "contactOfficer": {
      "name": "Dr. Rashmi Sen",
      "designation": "Medical Officer In-Charge",
      "phone": "+91 94253 11890"
    },
    "imageUrl": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Equipped with sterile facilities and power backup; ideal for community maternal care and ASHA worker drills."
  },
  {
    "id": "ASSET-IND-06",
    "name": "ITI Vocational & IT Training Lab",
    "type": "Computer Lab",
    "department": "Department of Technical Education & Skill",
    "location": "Sector C, Sanwer Road Industrial Area, Indore",
    "district": "Indore",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 318,
      "y": 412,
      "lat": 22.7589,
      "lng": 75.8452
    },
    "capacity": 50,
    "areaSqFt": 1900,
    "status": "Occupied",
    "idleScore": 33,
    "utilizationScore": 67,
    "annualMaintenanceCost": 340000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 40,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 30,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 70,
      "helipadAccessible": false,
      "waterStorageLiters": 4000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 05:30 PM",
      "predictedIdleHoursNext48h": 14,
      "confidenceScore": 0.91
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 70
      },
      {
        "day": "Tue",
        "utilization": 75
      },
      {
        "day": "Wed",
        "utilization": 68
      },
      {
        "day": "Thu",
        "utilization": 72
      },
      {
        "day": "Fri",
        "utilization": 65
      },
      {
        "day": "Sat",
        "utilization": 50
      },
      {
        "day": "Sun",
        "utilization": 15
      }
    ],
    "contactOfficer": {
      "name": "Girish Mukati",
      "designation": "Principal, Govt ITI Sanwer",
      "phone": "+91 98260 11984"
    },
    "imageUrl": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Active industrial corridor training lab; consistently high placement outcome rate."
  },
  {
    "id": "ASSET-IND-25",
    "name": "Vijay Nagar Ward Community Centre",
    "type": "Community Hall",
    "department": "Indore Municipal Corporation (IMC)",
    "location": "Scheme 54, Vijay Nagar, Indore",
    "district": "Indore",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 322,
      "y": 414,
      "lat": 22.7532,
      "lng": 75.8941
    },
    "capacity": 110,
    "areaSqFt": 3200,
    "status": "Idle",
    "idleScore": 69,
    "utilizationScore": 31,
    "annualMaintenanceCost": 310000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 40,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 180,
      "helipadAccessible": false,
      "waterStorageLiters": 9000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 28,
      "confidenceScore": 0.92
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 30
      },
      {
        "day": "Tue",
        "utilization": 35
      },
      {
        "day": "Wed",
        "utilization": 32
      },
      {
        "day": "Thu",
        "utilization": 38
      },
      {
        "day": "Fri",
        "utilization": 35
      },
      {
        "day": "Sat",
        "utilization": 40
      },
      {
        "day": "Sun",
        "utilization": 20
      }
    ],
    "contactOfficer": {
      "name": "Shailendra Mishra",
      "designation": "Zonal Officer, IMC Zone 3",
      "phone": "+91 98261 44320"
    },
    "imageUrl": "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Strategically positioned in high-density urban residential belt; great for community outreach camps."
  },
  {
    "id": "ASSET-IND-26",
    "name": "Govt. Arts & Commerce College Seminar Hall",
    "type": "Government School",
    "department": "Department of Higher Education",
    "location": "Old Palasia, AB Road, Indore",
    "district": "Indore",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 320,
      "y": 418,
      "lat": 22.7231,
      "lng": 75.8821
    },
    "capacity": 180,
    "areaSqFt": 4500,
    "status": "Occupied",
    "idleScore": 29,
    "utilizationScore": 71,
    "annualMaintenanceCost": 420000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 10,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 60,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 260,
      "helipadAccessible": false,
      "waterStorageLiters": 12000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 03:30 PM",
      "predictedIdleHoursNext48h": 14,
      "confidenceScore": 0.9
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 75
      },
      {
        "day": "Tue",
        "utilization": 80
      },
      {
        "day": "Wed",
        "utilization": 72
      },
      {
        "day": "Thu",
        "utilization": 75
      },
      {
        "day": "Fri",
        "utilization": 70
      },
      {
        "day": "Sat",
        "utilization": 50
      },
      {
        "day": "Sun",
        "utilization": 25
      }
    ],
    "contactOfficer": {
      "name": "Dr. Alok Ranjan",
      "designation": "Dean of Student Welfare",
      "phone": "+91 94250 33819"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Excellent tier-2 auditorium with tiered seating; suited for district entrepreneurship summits."
  },
  {
    "id": "ASSET-IND-27",
    "name": "Rau Gram Panchayat Bhavan",
    "type": "Panchayat Bhavan",
    "department": "Panchayat & Rural Development",
    "location": "Bypass Junction, Rau, Indore",
    "district": "Indore",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 314,
      "y": 425,
      "lat": 22.6345,
      "lng": 75.8012
    },
    "capacity": 65,
    "areaSqFt": 2000,
    "status": "Idle",
    "idleScore": 82,
    "utilizationScore": 18,
    "annualMaintenanceCost": 190000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 4,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 30,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 90,
      "helipadAccessible": false,
      "waterStorageLiters": 6000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 40,
      "confidenceScore": 0.95
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 20
      },
      {
        "day": "Tue",
        "utilization": 15
      },
      {
        "day": "Wed",
        "utilization": 22
      },
      {
        "day": "Thu",
        "utilization": 18
      },
      {
        "day": "Fri",
        "utilization": 20
      },
      {
        "day": "Sat",
        "utilization": 10
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Govind Solanki",
      "designation": "Panchayat Secretary",
      "phone": "+91 98262 89012"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Clean semi-urban panchayat hall; immediate opportunity for rural artisan handicraft aggregation."
  },
  {
    "id": "ASSET-IND-28",
    "name": "Scheme 54 Municipal Reading Room",
    "type": "Library",
    "department": "Indore Municipal Corporation",
    "location": "Near Meghdoot Garden, Scheme 54, Indore",
    "district": "Indore",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 321,
      "y": 415,
      "lat": 22.7512,
      "lng": 75.8891
    },
    "capacity": 40,
    "areaSqFt": 1400,
    "status": "Active",
    "idleScore": 38,
    "utilizationScore": 62,
    "annualMaintenanceCost": 210000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 15,
      "projector": false,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 15,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 55,
      "helipadAccessible": false,
      "waterStorageLiters": 3000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 04:30 PM",
      "predictedIdleHoursNext48h": 16,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 65
      },
      {
        "day": "Tue",
        "utilization": 60
      },
      {
        "day": "Wed",
        "utilization": 68
      },
      {
        "day": "Thu",
        "utilization": 64
      },
      {
        "day": "Fri",
        "utilization": 60
      },
      {
        "day": "Sat",
        "utilization": 55
      },
      {
        "day": "Sun",
        "utilization": 30
      }
    ],
    "contactOfficer": {
      "name": "Vandana Joshi",
      "designation": "Assistant Librarian",
      "phone": "+91 98263 77120"
    },
    "imageUrl": "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Quiet reading facility with verified high-speed Wi-Fi; popular among civil services aspirants."
  },
  {
    "id": "ASSET-IND-29",
    "name": "Nehru Stadium Indoor Sports Pavilion",
    "type": "Sports Ground",
    "department": "Madhya Pradesh Sports & Youth Welfare",
    "location": "Residency Area, Navlakha, Indore",
    "district": "Indore",
    "state": "Madhya Pradesh",
    "coordinates": {
      "x": 320,
      "y": 421,
      "lat": 22.7089,
      "lng": 75.8745
    },
    "capacity": 320,
    "areaSqFt": 11000,
    "status": "Active",
    "idleScore": 25,
    "utilizationScore": 75,
    "annualMaintenanceCost": 680000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 120,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 500,
      "helipadAccessible": true,
      "waterStorageLiters": 20000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 01:00 PM",
      "predictedIdleHoursNext48h": 12,
      "confidenceScore": 0.94
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 80
      },
      {
        "day": "Tue",
        "utilization": 85
      },
      {
        "day": "Wed",
        "utilization": 75
      },
      {
        "day": "Thu",
        "utilization": 80
      },
      {
        "day": "Fri",
        "utilization": 85
      },
      {
        "day": "Sat",
        "utilization": 90
      },
      {
        "day": "Sun",
        "utilization": 60
      }
    ],
    "contactOfficer": {
      "name": "Devendra Rawat",
      "designation": "District Sports Officer",
      "phone": "+91 94254 99011"
    },
    "imageUrl": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High capacity indoor arena; priority emergency relief distribution staging post."
  },
  {
    "id": "ASSET-IND-07",
    "name": "Govt. Polytechnic College Auditorium",
    "type": "Government School",
    "department": "Department of Technical Education, UP",
    "location": "Vikas Nagar, Gomti Nagar, Lucknow",
    "district": "Lucknow",
    "state": "Uttar Pradesh",
    "coordinates": {
      "x": 454,
      "y": 296,
      "lat": 26.8589,
      "lng": 80.9981
    },
    "capacity": 250,
    "areaSqFt": 6200,
    "status": "Idle",
    "idleScore": 79,
    "utilizationScore": 21,
    "annualMaintenanceCost": 490000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 10,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 80,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 400,
      "helipadAccessible": false,
      "waterStorageLiters": 18000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 36,
      "confidenceScore": 0.94
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 25
      },
      {
        "day": "Tue",
        "utilization": 20
      },
      {
        "day": "Wed",
        "utilization": 28
      },
      {
        "day": "Thu",
        "utilization": 22
      },
      {
        "day": "Fri",
        "utilization": 24
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Er. R. K. Srivastava",
      "designation": "Principal & Head of Works",
      "phone": "+91 94150 18492"
    },
    "imageUrl": "https://images.unsplash.com/photo-1577495508048-b635879837f1?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Spacious state-of-the-art auditorium with acoustical treatment; major untapped resource on weekdays."
  },
  {
    "id": "ASSET-IND-30",
    "name": "Hazratganj Municipal Corporation Town Hall",
    "type": "Community Hall",
    "department": "Lucknow Municipal Corporation (LMC)",
    "location": "MG Marg, Hazratganj, Lucknow",
    "district": "Lucknow",
    "state": "Uttar Pradesh",
    "coordinates": {
      "x": 450,
      "y": 294,
      "lat": 26.8489,
      "lng": 80.9452
    },
    "capacity": 220,
    "areaSqFt": 5500,
    "status": "Occupied",
    "idleScore": 27,
    "utilizationScore": 73,
    "annualMaintenanceCost": 560000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 70,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 350,
      "helipadAccessible": false,
      "waterStorageLiters": 16000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 04:00 PM",
      "predictedIdleHoursNext48h": 12,
      "confidenceScore": 0.92
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 75
      },
      {
        "day": "Tue",
        "utilization": 80
      },
      {
        "day": "Wed",
        "utilization": 78
      },
      {
        "day": "Thu",
        "utilization": 72
      },
      {
        "day": "Fri",
        "utilization": 80
      },
      {
        "day": "Sat",
        "utilization": 65
      },
      {
        "day": "Sun",
        "utilization": 35
      }
    ],
    "contactOfficer": {
      "name": "Ajay Dwivedi",
      "designation": "Additional Municipal Commissioner",
      "phone": "+91 94151 77209"
    },
    "imageUrl": "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Prominent central civic hall; regular venue for official briefings and district election training."
  },
  {
    "id": "ASSET-IND-31",
    "name": "Alambagh Govt. Girls High School Lab",
    "type": "Computer Lab",
    "department": "Madhyamik Shiksha Vibhag, UP",
    "location": "Chander Nagar, Alambagh, Lucknow",
    "district": "Lucknow",
    "state": "Uttar Pradesh",
    "coordinates": {
      "x": 448,
      "y": 300,
      "lat": 26.8145,
      "lng": 80.9123
    },
    "capacity": 30,
    "areaSqFt": 1100,
    "status": "Idle",
    "idleScore": 73,
    "utilizationScore": 27,
    "annualMaintenanceCost": 210000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 28,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 15,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 45,
      "helipadAccessible": false,
      "waterStorageLiters": 3000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 32,
      "confidenceScore": 0.91
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 30
      },
      {
        "day": "Tue",
        "utilization": 25
      },
      {
        "day": "Wed",
        "utilization": 28
      },
      {
        "day": "Thu",
        "utilization": 32
      },
      {
        "day": "Fri",
        "utilization": 25
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Shashi Bala",
      "designation": "Headmistress",
      "phone": "+91 94152 44102"
    },
    "imageUrl": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Equipped with UP DigiShiksha terminals; available after 2:30 PM for girl student IT upskilling."
  },
  {
    "id": "ASSET-IND-32",
    "name": "Indira Nagar Urban Community Health Centre",
    "type": "Healthcare Facility",
    "department": "National Health Mission, UP",
    "location": "Sector 14, Indira Nagar, Lucknow",
    "district": "Lucknow",
    "state": "Uttar Pradesh",
    "coordinates": {
      "x": 456,
      "y": 292,
      "lat": 26.8821,
      "lng": 80.9845
    },
    "capacity": 50,
    "areaSqFt": 1700,
    "status": "Active",
    "idleScore": 39,
    "utilizationScore": 61,
    "annualMaintenanceCost": 290000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 6,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 25,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 80,
      "helipadAccessible": false,
      "waterStorageLiters": 7000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 03:00 PM",
      "predictedIdleHoursNext48h": 18,
      "confidenceScore": 0.88
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 65
      },
      {
        "day": "Tue",
        "utilization": 60
      },
      {
        "day": "Wed",
        "utilization": 68
      },
      {
        "day": "Thu",
        "utilization": 62
      },
      {
        "day": "Fri",
        "utilization": 58
      },
      {
        "day": "Sat",
        "utilization": 40
      },
      {
        "day": "Sun",
        "utilization": 20
      }
    ],
    "contactOfficer": {
      "name": "Dr. S. C. Tripathi",
      "designation": "Superintendent CHC",
      "phone": "+91 94153 99120"
    },
    "imageUrl": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Clean municipal healthcare space with cold-chain storage; ideal for public immunization awareness."
  },
  {
    "id": "ASSET-IND-33",
    "name": "Bakshi Ka Talab Block Panchayat Bhavan",
    "type": "Panchayat Bhavan",
    "department": "Panchayati Raj Directorate, UP",
    "location": "Sitapur Highway, Bakshi Ka Talab, Lucknow",
    "district": "Lucknow",
    "state": "Uttar Pradesh",
    "coordinates": {
      "x": 449,
      "y": 288,
      "lat": 26.9812,
      "lng": 80.8954
    },
    "capacity": 75,
    "areaSqFt": 2200,
    "status": "Idle",
    "idleScore": 77,
    "utilizationScore": 23,
    "annualMaintenanceCost": 200000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 4,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 35,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 110,
      "helipadAccessible": false,
      "waterStorageLiters": 6000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 36,
      "confidenceScore": 0.94
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 25
      },
      {
        "day": "Tue",
        "utilization": 20
      },
      {
        "day": "Wed",
        "utilization": 28
      },
      {
        "day": "Thu",
        "utilization": 25
      },
      {
        "day": "Fri",
        "utilization": 20
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Rampal Yadav",
      "designation": "Block Development Officer",
      "phone": "+91 94154 33019"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Rural-urban fringe hall; high idle exposure. Can host agro-machinery maintenance workshops."
  },
  {
    "id": "ASSET-IND-04",
    "name": "Sub-Divisional Sports Complex Gymnasium",
    "type": "Sports Ground",
    "department": "Sports & Youth Services, Govt of Maharashtra",
    "location": "Near Agriculture College Ground, Shivajinagar, Pune",
    "district": "Pune",
    "state": "Maharashtra",
    "coordinates": {
      "x": 282,
      "y": 538,
      "lat": 18.5312,
      "lng": 73.8489
    },
    "capacity": 350,
    "areaSqFt": 14000,
    "status": "Occupied",
    "idleScore": 23,
    "utilizationScore": 77,
    "annualMaintenanceCost": 720000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 150,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 550,
      "helipadAccessible": true,
      "waterStorageLiters": 24000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 02:00 PM",
      "predictedIdleHoursNext48h": 12,
      "confidenceScore": 0.95
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 80
      },
      {
        "day": "Tue",
        "utilization": 85
      },
      {
        "day": "Wed",
        "utilization": 78
      },
      {
        "day": "Thu",
        "utilization": 82
      },
      {
        "day": "Fri",
        "utilization": 88
      },
      {
        "day": "Sat",
        "utilization": 90
      },
      {
        "day": "Sun",
        "utilization": 65
      }
    ],
    "contactOfficer": {
      "name": "Sanjay Bhosale",
      "designation": "Deputy Director, Sports",
      "phone": "+91 98220 89112"
    },
    "imageUrl": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Primary civic sports pavilion; designated Tier-1 emergency flood and transit triage node."
  },
  {
    "id": "ASSET-IND-34",
    "name": "Kothrud Municipal Ward Civic Hall",
    "type": "Community Hall",
    "department": "Pune Municipal Corporation (PMC)",
    "location": "Paud Road, Kothrud, Pune",
    "district": "Pune",
    "state": "Maharashtra",
    "coordinates": {
      "x": 278,
      "y": 542,
      "lat": 18.5078,
      "lng": 73.8078
    },
    "capacity": 130,
    "areaSqFt": 3600,
    "status": "Active",
    "idleScore": 44,
    "utilizationScore": 56,
    "annualMaintenanceCost": 380000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 40,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 200,
      "helipadAccessible": false,
      "waterStorageLiters": 10000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 03:00 PM",
      "predictedIdleHoursNext48h": 20,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 60
      },
      {
        "day": "Tue",
        "utilization": 55
      },
      {
        "day": "Wed",
        "utilization": 58
      },
      {
        "day": "Thu",
        "utilization": 62
      },
      {
        "day": "Fri",
        "utilization": 60
      },
      {
        "day": "Sat",
        "utilization": 45
      },
      {
        "day": "Sun",
        "utilization": 25
      }
    ],
    "contactOfficer": {
      "name": "Sunil Joshi",
      "designation": "Assistant Municipal Commissioner",
      "phone": "+91 98221 44091"
    },
    "imageUrl": "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High civic activity area; excellent venue for Senior Citizen clubs and localized cultural events."
  },
  {
    "id": "ASSET-IND-35",
    "name": "Hadapsar Govt. ITI Electronics Lab",
    "type": "Computer Lab",
    "department": "Directorate of Vocational Education & Training",
    "location": "Magarpatta Road, Hadapsar, Pune",
    "district": "Pune",
    "state": "Maharashtra",
    "coordinates": {
      "x": 288,
      "y": 545,
      "lat": 18.5021,
      "lng": 73.9281
    },
    "capacity": 40,
    "areaSqFt": 1500,
    "status": "Idle",
    "idleScore": 71,
    "utilizationScore": 29,
    "annualMaintenanceCost": 280000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 36,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 25,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 55,
      "helipadAccessible": false,
      "waterStorageLiters": 3500
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 32,
      "confidenceScore": 0.92
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 30
      },
      {
        "day": "Tue",
        "utilization": 35
      },
      {
        "day": "Wed",
        "utilization": 32
      },
      {
        "day": "Thu",
        "utilization": 28
      },
      {
        "day": "Fri",
        "utilization": 26
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Pravin Kulkarni",
      "designation": "Principal, ITI Hadapsar",
      "phone": "+91 98222 77120"
    },
    "imageUrl": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Proximity to industrial corridor makes this an ideal setup for evening IoT & electronics hardware courses."
  },
  {
    "id": "ASSET-IND-36",
    "name": "Aundh Zonal Administrative Training Hall",
    "type": "Training Centre",
    "department": "YASHADA (State Administrative Academy)",
    "location": "Baner Road, Aundh, Pune",
    "district": "Pune",
    "state": "Maharashtra",
    "coordinates": {
      "x": 279,
      "y": 535,
      "lat": 18.5589,
      "lng": 73.8091
    },
    "capacity": 55,
    "areaSqFt": 1800,
    "status": "Active",
    "idleScore": 46,
    "utilizationScore": 54,
    "annualMaintenanceCost": 320000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 15,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 30,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 75,
      "helipadAccessible": false,
      "waterStorageLiters": 4000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 04:00 PM",
      "predictedIdleHoursNext48h": 18,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 58
      },
      {
        "day": "Tue",
        "utilization": 60
      },
      {
        "day": "Wed",
        "utilization": 55
      },
      {
        "day": "Thu",
        "utilization": 58
      },
      {
        "day": "Fri",
        "utilization": 52
      },
      {
        "day": "Sat",
        "utilization": 35
      },
      {
        "day": "Sun",
        "utilization": 15
      }
    ],
    "contactOfficer": {
      "name": "Meera Deshpande",
      "designation": "Course Director, YASHADA",
      "phone": "+91 98223 90184"
    },
    "imageUrl": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Premier governance training space; regularly hosts municipal officer executive modules."
  },
  {
    "id": "ASSET-IND-37",
    "name": "Hinjawadi Gram Panchayat Community Centre",
    "type": "Panchayat Bhavan",
    "department": "Rural Development Department, Maharashtra",
    "location": "Maan Road, Hinjawadi Phase 1, Pune",
    "district": "Pune",
    "state": "Maharashtra",
    "coordinates": {
      "x": 274,
      "y": 534,
      "lat": 18.5912,
      "lng": 73.7389
    },
    "capacity": 90,
    "areaSqFt": 2500,
    "status": "Idle",
    "idleScore": 78,
    "utilizationScore": 22,
    "annualMaintenanceCost": 240000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 5,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 35,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 130,
      "helipadAccessible": false,
      "waterStorageLiters": 7000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 36,
      "confidenceScore": 0.94
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 22
      },
      {
        "day": "Tue",
        "utilization": 28
      },
      {
        "day": "Wed",
        "utilization": 20
      },
      {
        "day": "Thu",
        "utilization": 25
      },
      {
        "day": "Fri",
        "utilization": 22
      },
      {
        "day": "Sat",
        "utilization": 15
      },
      {
        "day": "Sun",
        "utilization": 5
      }
    ],
    "contactOfficer": {
      "name": "Ganesh Gaikwad",
      "designation": "Gram Sevak",
      "phone": "+91 98224 55190"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Located directly across tech park gates; massive potential for blue-collar staff financial literacy workshops."
  },
  {
    "id": "ASSET-IND-38",
    "name": "Swargate District Sports Complex Hall",
    "type": "Sports Ground",
    "department": "Pune District Sports Council",
    "location": "Tilak Road, Swargate, Pune",
    "district": "Pune",
    "state": "Maharashtra",
    "coordinates": {
      "x": 281,
      "y": 544,
      "lat": 18.5012,
      "lng": 73.8567
    },
    "capacity": 200,
    "areaSqFt": 6800,
    "status": "Active",
    "idleScore": 31,
    "utilizationScore": 69,
    "annualMaintenanceCost": 510000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 80,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 350,
      "helipadAccessible": false,
      "waterStorageLiters": 15000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 01:30 PM",
      "predictedIdleHoursNext48h": 15,
      "confidenceScore": 0.91
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 70
      },
      {
        "day": "Tue",
        "utilization": 75
      },
      {
        "day": "Wed",
        "utilization": 68
      },
      {
        "day": "Thu",
        "utilization": 72
      },
      {
        "day": "Fri",
        "utilization": 75
      },
      {
        "day": "Sat",
        "utilization": 80
      },
      {
        "day": "Sun",
        "utilization": 50
      }
    ],
    "contactOfficer": {
      "name": "Sachin More",
      "designation": "Manager, Swargate Complex",
      "phone": "+91 98225 11802"
    },
    "imageUrl": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High transit accessibility node; secondary alternative for sports meets and civic relief staging."
  },
  {
    "id": "ASSET-IND-09",
    "name": "Sardar Patel Sports Complex Athletic Pavilion",
    "type": "Sports Ground",
    "department": "Sports Authority of Gujarat (SAG)",
    "location": "Stadium Road, Navrangpura, Ahmedabad",
    "district": "Ahmedabad",
    "state": "Gujarat",
    "coordinates": {
      "x": 236,
      "y": 388,
      "lat": 23.0389,
      "lng": 72.5612
    },
    "capacity": 450,
    "areaSqFt": 18000,
    "status": "Occupied",
    "idleScore": 18,
    "utilizationScore": 82,
    "annualMaintenanceCost": 850000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 200,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 700,
      "helipadAccessible": true,
      "waterStorageLiters": 35000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Tomorrow, 12:00 PM",
      "predictedIdleHoursNext48h": 10,
      "confidenceScore": 0.96
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 85
      },
      {
        "day": "Tue",
        "utilization": 90
      },
      {
        "day": "Wed",
        "utilization": 82
      },
      {
        "day": "Thu",
        "utilization": 88
      },
      {
        "day": "Fri",
        "utilization": 85
      },
      {
        "day": "Sat",
        "utilization": 92
      },
      {
        "day": "Sun",
        "utilization": 70
      }
    ],
    "contactOfficer": {
      "name": "Kirit Patel",
      "designation": "Senior Sports Officer, SAG",
      "phone": "+91 98250 18490"
    },
    "imageUrl": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Flagship municipal athletics and indoor sports complex; high capacity and certified power redundancy."
  },
  {
    "id": "ASSET-IND-39",
    "name": "Maninagar Urban Community Hall",
    "type": "Community Hall",
    "department": "Ahmedabad Municipal Corporation (AMC)",
    "location": "Near Kankaria Lake, Maninagar, Ahmedabad",
    "district": "Ahmedabad",
    "state": "Gujarat",
    "coordinates": {
      "x": 242,
      "y": 394,
      "lat": 22.9978,
      "lng": 72.6021
    },
    "capacity": 150,
    "areaSqFt": 3900,
    "status": "Idle",
    "idleScore": 74,
    "utilizationScore": 26,
    "annualMaintenanceCost": 370000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 50,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 220,
      "helipadAccessible": false,
      "waterStorageLiters": 11000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 34,
      "confidenceScore": 0.93
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 28
      },
      {
        "day": "Tue",
        "utilization": 30
      },
      {
        "day": "Wed",
        "utilization": 25
      },
      {
        "day": "Thu",
        "utilization": 28
      },
      {
        "day": "Fri",
        "utilization": 30
      },
      {
        "day": "Sat",
        "utilization": 35
      },
      {
        "day": "Sun",
        "utilization": 20
      }
    ],
    "contactOfficer": {
      "name": "Hitesh Brahmbhatt",
      "designation": "Deputy Health Officer, South Zone",
      "phone": "+91 98251 77120"
    },
    "imageUrl": "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Scenic location near Kankaria; underutilized during mid-week mornings; prime location for senior yoga and health camps."
  },
  {
    "id": "ASSET-IND-40",
    "name": "Chandkheda Govt. Secondary School Activity Room",
    "type": "Government School",
    "department": "Education Department, Gujarat",
    "location": "IOC Road, Chandkheda, Ahmedabad",
    "district": "Ahmedabad",
    "state": "Gujarat",
    "coordinates": {
      "x": 235,
      "y": 382,
      "lat": 23.1123,
      "lng": 72.5878
    },
    "capacity": 60,
    "areaSqFt": 1800,
    "status": "Idle",
    "idleScore": 83,
    "utilizationScore": 17,
    "annualMaintenanceCost": 230000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 12,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 20,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 90,
      "helipadAccessible": false,
      "waterStorageLiters": 5000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, Immediately",
      "predictedIdleHoursNext48h": 38,
      "confidenceScore": 0.95
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 20
      },
      {
        "day": "Tue",
        "utilization": 18
      },
      {
        "day": "Wed",
        "utilization": 15
      },
      {
        "day": "Thu",
        "utilization": 20
      },
      {
        "day": "Fri",
        "utilization": 18
      },
      {
        "day": "Sat",
        "utilization": 10
      },
      {
        "day": "Sun",
        "utilization": 0
      }
    ],
    "contactOfficer": {
      "name": "Mehul Dave",
      "designation": "Principal",
      "phone": "+91 98252 33819"
    },
    "imageUrl": "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "High idle score during afternoon hours; recommended for local youth vocational and hobby classes."
  },
  {
    "id": "ASSET-IND-41",
    "name": "Vastrapur Public Library & Study Wing",
    "type": "Library",
    "department": "Ahmedabad Municipal Corporation",
    "location": "Near Vastrapur Lake, Ahmedabad",
    "district": "Ahmedabad",
    "state": "Gujarat",
    "coordinates": {
      "x": 232,
      "y": 391,
      "lat": 23.0354,
      "lng": 72.5291
    },
    "capacity": 50,
    "areaSqFt": 1700,
    "status": "Active",
    "idleScore": 36,
    "utilizationScore": 64,
    "annualMaintenanceCost": 260000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 20,
      "projector": false,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 25,
      "audioSystem": false
    },
    "emergencySuitability": {
      "isShelterReady": false,
      "hasMedicalPoints": false,
      "maxEmergencyCapacity": 65,
      "helipadAccessible": false,
      "waterStorageLiters": 3500
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Today, 03:00 PM",
      "predictedIdleHoursNext48h": 16,
      "confidenceScore": 0.89
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 65
      },
      {
        "day": "Tue",
        "utilization": 70
      },
      {
        "day": "Wed",
        "utilization": 62
      },
      {
        "day": "Thu",
        "utilization": 68
      },
      {
        "day": "Fri",
        "utilization": 65
      },
      {
        "day": "Sat",
        "utilization": 55
      },
      {
        "day": "Sun",
        "utilization": 40
      }
    ],
    "contactOfficer": {
      "name": "Neeta Shah",
      "designation": "Librarian In-Charge",
      "phone": "+91 98253 99018"
    },
    "imageUrl": "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Quiet study environment with dedicated digital terminals; high student satisfaction ratings."
  },
  {
    "id": "ASSET-IND-42",
    "name": "Sabarmati Riverfront Disaster Staging Pavilion",
    "type": "Sports Ground",
    "department": "Sabarmati Riverfront Development Corp Ltd (SRFDCL)",
    "location": "Riverfront West Promenade, Ahmedabad",
    "district": "Ahmedabad",
    "state": "Gujarat",
    "coordinates": {
      "x": 238,
      "y": 389,
      "lat": 23.0298,
      "lng": 72.5714
    },
    "capacity": 350,
    "areaSqFt": 15000,
    "status": "Emergency Reserved",
    "idleScore": 86,
    "utilizationScore": 14,
    "annualMaintenanceCost": 610000,
    "facilities": {
      "electricity": true,
      "internet": true,
      "computers": 0,
      "projector": true,
      "airConditioned": false,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "parkingSpaces": 180,
      "audioSystem": true
    },
    "emergencySuitability": {
      "isShelterReady": true,
      "hasMedicalPoints": true,
      "maxEmergencyCapacity": 600,
      "helipadAccessible": true,
      "waterStorageLiters": 30000
    },
    "upcomingAvailability": {
      "nextIdleSlot": "Reserved Standby",
      "predictedIdleHoursNext48h": 44,
      "confidenceScore": 0.98
    },
    "utilizationHistory": [
      {
        "day": "Mon",
        "utilization": 12
      },
      {
        "day": "Tue",
        "utilization": 15
      },
      {
        "day": "Wed",
        "utilization": 10
      },
      {
        "day": "Thu",
        "utilization": 14
      },
      {
        "day": "Fri",
        "utilization": 18
      },
      {
        "day": "Sat",
        "utilization": 20
      },
      {
        "day": "Sun",
        "utilization": 10
      }
    ],
    "contactOfficer": {
      "name": "R. M. Barad",
      "designation": "Executive Director, SRFDCL",
      "phone": "+91 98254 11209"
    },
    "imageUrl": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800&auto=format&fit=crop",
    "aiRecommendation": "Wide open riverfront pavilion with dedicated emergency helipad access and high-volume water mains."
  }
];
export const DEMO_DEMAND_ZONES: DemandZone[] = [
  {
    id: 'ZONE-DEL-12',
    wardName: 'Ward 12 (Shahdara - Seelampur)',
    district: 'Delhi',
    category: 'Digital Training',
    demandLevel: 'High Demand',
    activeRequests: 18,
    availableCapacity: 45,
    deficit: 190,
    aiInsight: 'Ward 12 has high demand for digital training facilities (235 applicants) but only one actively shared computer lab.',
    recommendedAction: 'Activate 3 nearby underutilized school computer labs during 4:00 PM – 7:30 PM shift.',
    coordinates: { x: 372, y: 255 },
  },
  {
    id: 'ZONE-JPR-07',
    wardName: 'Ward 24 (Sanganer Industrial Belt)',
    district: 'Jaipur',
    category: 'Skill Development',
    demandLevel: 'High Demand',
    activeRequests: 14,
    availableCapacity: 80,
    deficit: 140,
    aiInsight: 'High concentration of youth requesting handicraft export & digital marketing certification.',
    recommendedAction: 'Repurpose idle daytime space at Sanganer Polytechnic & Secondary School Hall.',
    coordinates: { x: 312, y: 315 },
  },
  {
    id: 'ZONE-BHP-03',
    wardName: 'Ward 08 (Berasia Road)',
    district: 'Bhopal',
    category: 'Healthcare Programs',
    demandLevel: 'Medium Demand',
    activeRequests: 9,
    availableCapacity: 120,
    deficit: 45,
    aiInsight: 'Seasonal immunization and pediatric wellness camps require sanitized hall infrastructure.',
    recommendedAction: 'Schedule weekly rotations across Model Panchayat Bhavans.',
    coordinates: { x: 382, y: 388 },
  },
  {
    id: 'ZONE-PUN-19',
    wardName: 'Ward 19 (Hadapsar Tech Corridor)',
    district: 'Pune',
    category: 'Community Events',
    demandLevel: 'High Demand',
    activeRequests: 22,
    availableCapacity: 110,
    deficit: 310,
    aiInsight: 'Surge in civic associations seeking non-commercial cultural and skill development spaces.',
    recommendedAction: 'Open Municipal Sports Pavilion conference halls for regulated community access.',
    coordinates: { x: 305, y: 554 },
  },
  {
    id: 'ZONE-IND-05',
    wardName: 'Ward 31 (Pardesipura)',
    district: 'Indore',
    category: 'Sports Facilities',
    demandLevel: 'Medium Demand',
    activeRequests: 11,
    availableCapacity: 150,
    deficit: 60,
    aiInsight: 'Rising demand for grassroots athletics & Khelo India district trials.',
    recommendedAction: 'Coordinate after-hours access to Govt Higher Secondary sports field.',
    coordinates: { x: 334, y: 408 },
  },
  {
    id: 'ZONE-LKO-11',
    wardName: 'Ward 14 (Aliganj)',
    district: 'Lucknow',
    category: 'Education',
    demandLevel: 'Low Demand',
    activeRequests: 4,
    availableCapacity: 190,
    deficit: 0,
    aiInsight: 'Current educational facilities are well balanced with regional demand.',
    recommendedAction: 'Maintain current maintenance schedule and standby emergency status.',
    coordinates: { x: 468, y: 304 },
  },
];

export const INITIAL_ACTIVITY_FEED: ActivityNotification[] = [
  {
    "id": "ACT-01",
    "title": "Resource allocation confirmed",
    "description": "Govt. Senior Secondary School Computer Lab booked for PMKVY Digital Literacy Workshop (40 trainees).",
    "timestamp": "12 mins ago",
    "type": "allocation",
    "assetName": "Govt. Senior Secondary School Computer Lab"
  },
  {
    "id": "ACT-02",
    "title": "Priority booking reassigned",
    "description": "Volunteer assembly rescheduled to Sanganer Gram Panchayat Hall for Statutory Election Training.",
    "timestamp": "45 mins ago",
    "type": "recall",
    "assetName": "District Community Multi-Purpose Hall"
  },
  {
    "id": "ACT-03",
    "title": "Idle facility flagged for activation",
    "description": "Bakshi Ka Talab Panchayat Bhavan flagged with 77% idle rate; agro-machinery training cohort proposed.",
    "timestamp": "2 hours ago",
    "type": "idle_alert",
    "assetName": "Bakshi Ka Talab Block Panchayat Bhavan"
  },
  {
    "id": "ACT-04",
    "title": "Emergency reserve status updated",
    "description": "10 high-capacity disaster shelters verified with dual-backup generators and safe water storage across 7 districts.",
    "timestamp": "3 hours ago",
    "type": "emergency",
    "assetName": "Sub-Divisional Emergency Disaster Shelter"
  },
  {
    "id": "ACT-05",
    "title": "Cross-department resource sharing agreement activated",
    "description": "Education Dept shared 30 afternoon computer terminals with Skill Development Mission in Malviya Nagar.",
    "timestamp": "4 hours ago",
    "type": "sharing",
    "assetName": "Govt. Senior Secondary School Computer Lab"
  }
];

export const RECALL_SCENARIO_DEMO: RecallScenario = {
  id: 'SCENARIO-REC-01',
  title: 'Sudden High-Priority Administration Meeting',
  currentBooking: {
    assetName: 'Government Model Senior School Multi-Purpose Hall',
    assetId: 'ASSET-REC-SRC',
    event: 'Yuva Digital Skill Development Workshop',
    department: 'Skill Development & Entrepreneurship',
    time: 'Tomorrow, 2:00 PM – 6:00 PM',
    attendees: 45,
    priority: 'Community Program (Tier 3)',
  },
  incomingHighPriority: {
    requestor: 'District Disaster Management Authority & Collectorate',
    event: 'Urgent Monsoon Flood Preparedness & Relief Coordination Meeting',
    urgency: 'Tier 1 - Statutory Emergency Priority',
    time: 'Tomorrow, 2:00 PM – 5:30 PM',
    reason: 'Executive crisis meeting convened by District Magistrate with 42 administrative nodal officers.',
    authorizedBy: 'District Collector & Magistrate',
  },
  suggestedAlternative: {
    asset: {
      id: 'ASSET-ALT-01',
      name: 'District Community Training Centre (Annexe)',
      type: 'Training Centre',
      department: 'Department of Rural Development',
      location: 'Civil Lines Road (1.6 km from original venue)',
      district: 'Jaipur',
      state: 'Rajasthan',
      coordinates: { x: 311, y: 312, lat: 26.915, lng: 75.79 },
      capacity: 60,
      areaSqFt: 2200,
      status: 'Idle',
      idleScore: 89,
      utilizationScore: 11,
      annualMaintenanceCost: 350000,
      facilities: {
        electricity: true,
        internet: true,
        computers: 30,
        projector: true,
        airConditioned: true,
        wheelchairAccessible: true,
        powerBackup: true,
        drinkingWater: true,
        parkingSpaces: 25,
        audioSystem: true,
      },
      emergencySuitability: {
        isShelterReady: false,
        hasMedicalPoints: false,
        maxEmergencyCapacity: 80,
        helipadAccessible: false,
        waterStorageLiters: 4000,
      },
      upcomingAvailability: {
        nextIdleSlot: 'Immediate - Unbooked tomorrow afternoon',
        predictedIdleHoursNext48h: 36,
        confidenceScore: 97,
      },
      utilizationHistory: [
        { day: 'Mon', utilization: 12 },
        { day: 'Tue', utilization: 15 },
        { day: 'Wed', utilization: 10 },
        { day: 'Thu', utilization: 8 },
        { day: 'Fri', utilization: 14 },
        { day: 'Sat', utilization: 0 },
        { day: 'Sun', utilization: 0 },
      ],
      contactOfficer: {
        name: 'Smt. Kavita Meena',
        designation: 'Assistant Director of Training',
        phone: '+91 98290 88219',
      },
      imageUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?q=80&w=800&auto=format&fit=crop',
      aiRecommendation: 'Identical AV equipment and verified 30-seater computer cluster. Zero distance friction (1.6km).',
    },
    matchScore: 94,
    distanceDiffKm: 1.6,
    additionalBenefits: [
      '1.6 km from original venue with direct public bus corridor',
      'Higher internet bandwidth (100 Mbps leased line vs 40 Mbps)',
      'Pre-configured presentation audio system and backup generator',
      'Zero calendar conflict with 99.2% availability confidence',
    ],
  },
  step: 1,
  status: 'initial',
};

export const DEPARTMENTS_DATA = [
  {
    name: 'Education & Literacy',
    registeredAssets: 4210,
    activeShared: 1840,
    idleNodes: 980,
    crossShareEfficiency: '+34%',
    color: '#3B82F6',
    iconName: 'GraduationCap',
  },
  {
    name: 'Rural Development & PR',
    registeredAssets: 3890,
    activeShared: 1420,
    idleNodes: 1250,
    crossShareEfficiency: '+29%',
    color: '#10B981',
    iconName: 'Building2',
  },
  {
    name: 'Youth Affairs & Sports',
    registeredAssets: 1150,
    activeShared: 680,
    idleNodes: 310,
    crossShareEfficiency: '+22%',
    color: '#F59E0B',
    iconName: 'Trophy',
  },
  {
    name: 'Skill Development & Ent.',
    registeredAssets: 1420,
    activeShared: 980,
    idleNodes: 240,
    crossShareEfficiency: '+41%',
    color: '#8B5CF6',
    iconName: 'Briefcase',
  },
  {
    name: 'Health & Family Welfare',
    registeredAssets: 960,
    activeShared: 540,
    idleNodes: 180,
    crossShareEfficiency: '+18%',
    color: '#EF4444',
    iconName: 'Activity',
  },
  {
    name: 'Municipal Administration',
    registeredAssets: 856,
    activeShared: 490,
    idleNodes: 210,
    crossShareEfficiency: '+26%',
    color: '#06B6D4',
    iconName: 'Landmark',
  },
];

export const DEMO_NOTIFICATIONS = [
  {
    "id": "NOTIF-01",
    "title": "High idle cost exposure detected",
    "message": "Bakshi Ka Talab Panchayat Bhavan (Lucknow) has 36 idle hours predicted for next week.",
    "time": "15m ago",
    "type": "idle_alert",
    "read": false
  },
  {
    "id": "NOTIF-02",
    "title": "Upcoming booking conflict resolved",
    "message": "Election briefing safely allocated to Hazratganj Town Hall with zero overlap.",
    "time": "40m ago",
    "type": "allocation",
    "read": false
  },
  {
    "id": "NOTIF-03",
    "title": "Emergency reserve readiness confirmed",
    "message": "All 10 designated emergency disaster shelters passed battery and generator backup checks.",
    "time": "2h ago",
    "type": "emergency",
    "read": true
  },
  {
    "id": "NOTIF-04",
    "title": "Pending allocation request",
    "message": "National Health Mission requested Saturday hall access at Kolar Road Health Centre.",
    "time": "3h ago",
    "type": "allocation",
    "read": true
  }
];

export const INITIAL_ALLOCATIONS: AllocationRecord[] = [
  {
    "allocationId": "ALLOC-2026-001",
    "resourceId": "ASSET-IND-01",
    "resourceName": "Govt. Senior Secondary School Computer Lab",
    "requesterPurpose": "PMKVY Digital Literacy & Python Certification Workshop",
    "organization": "Rajasthan Skill & Livelihoods Development Corp",
    "department": "Department of Skill Development & Entrepreneurship",
    "peopleCount": 40,
    "date": "Tomorrow",
    "startTime": "10:00 AM",
    "endTime": "02:00 PM",
    "duration": 4,
    "location": "Sector 4, Malviya Nagar, Jaipur",
    "district": "Jaipur",
    "requiredFacilities": {
      "computers": true,
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 2,
    "priorityLabel": "Level 2: Education / Skill Development",
    "allocationStatus": "Active",
    "createdAt": "Yesterday, 04:30 PM",
    "originalMatchScore": 96
  },
  {
    "allocationId": "ALLOC-2026-002",
    "resourceId": "ASSET-IND-02",
    "resourceName": "District Community Multi-Purpose Hall",
    "requesterPurpose": "Sub-Divisional Official Land Records & Revenue Review",
    "organization": "District Collectorate Office",
    "department": "Department of Revenue & Land Reforms",
    "peopleCount": 75,
    "date": "Tomorrow",
    "startTime": "11:00 AM",
    "endTime": "03:00 PM",
    "duration": 4,
    "location": "Collectorate Circle, Bani Park, Jaipur",
    "district": "Jaipur",
    "requiredFacilities": {
      "projector": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "audioSystem": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 3,
    "priorityLabel": "Level 3: Government Inter-Departmental Requirement",
    "allocationStatus": "Active",
    "createdAt": "Yesterday, 06:15 PM",
    "originalMatchScore": 92
  },
  {
    "allocationId": "ALLOC-2026-003",
    "resourceId": "ASSET-IND-04",
    "resourceName": "Sub-Divisional Sports Complex Gymnasium",
    "requesterPurpose": "Inter-Collegiate Badminton Selection Trials & Coaching Clinic",
    "organization": "District Sports Directorate",
    "department": "Sports & Youth Services, Govt of Maharashtra",
    "peopleCount": 140,
    "date": "Tomorrow",
    "startTime": "08:30 AM",
    "endTime": "01:30 PM",
    "duration": 5,
    "location": "Shivajinagar, Pune",
    "district": "Pune",
    "requiredFacilities": {
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "audioSystem": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 2,
    "priorityLabel": "Level 2: Youth & Athletic Development",
    "allocationStatus": "Active",
    "createdAt": "Yesterday, 02:00 PM",
    "originalMatchScore": 94
  },
  {
    "allocationId": "ALLOC-2026-004",
    "resourceId": "ASSET-IND-05",
    "resourceName": "Municipal Reading Room & Digital Study Centre",
    "requesterPurpose": "Civil Services & State PSC Aspirants Mentorship Session",
    "organization": "Delhi Public Library Board",
    "department": "Municipal Corporation of Delhi (MCD)",
    "peopleCount": 45,
    "date": "Tomorrow",
    "startTime": "09:00 AM",
    "endTime": "01:00 PM",
    "duration": 4,
    "location": "Karol Bagh, Central Delhi",
    "district": "Delhi",
    "requiredFacilities": {
      "computers": true,
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 2,
    "priorityLabel": "Level 2: Educational Advancement",
    "allocationStatus": "Active",
    "createdAt": "2 days ago",
    "originalMatchScore": 91
  },
  {
    "allocationId": "ALLOC-2026-005",
    "resourceId": "ASSET-IND-06",
    "resourceName": "ITI Vocational & IT Training Lab",
    "requesterPurpose": "Self-Help Group (SHG) Women Digital Banking & E-Commerce Onboarding",
    "organization": "State Rural Livelihood Mission",
    "department": "Department of Technical Education & Skill",
    "peopleCount": 35,
    "date": "Tomorrow",
    "startTime": "02:00 PM",
    "endTime": "05:30 PM",
    "duration": 3.5,
    "location": "Sanwer Road, Indore",
    "district": "Indore",
    "requiredFacilities": {
      "computers": true,
      "projector": true,
      "airConditioned": true,
      "powerBackup": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 2,
    "priorityLabel": "Level 2: Livelihoods & Women Empowerment",
    "allocationStatus": "Active",
    "createdAt": "Yesterday, 11:00 AM",
    "originalMatchScore": 95
  },
  {
    "allocationId": "ALLOC-2026-006",
    "resourceId": "ASSET-IND-09",
    "resourceName": "Sardar Patel Sports Complex Athletic Pavilion",
    "requesterPurpose": "State Athletics Championship Conditioning & Fitness Camp",
    "organization": "Gujarat Athletics Association",
    "department": "Sports Authority of Gujarat (SAG)",
    "peopleCount": 180,
    "date": "Tomorrow",
    "startTime": "07:00 AM",
    "endTime": "11:30 AM",
    "duration": 4.5,
    "location": "Navrangpura, Ahmedabad",
    "district": "Ahmedabad",
    "requiredFacilities": {
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true,
      "audioSystem": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 2,
    "priorityLabel": "Level 2: State Sports Development",
    "allocationStatus": "Active",
    "createdAt": "3 days ago",
    "originalMatchScore": 97
  },
  {
    "allocationId": "ALLOC-2026-007",
    "resourceId": "ASSET-IND-12",
    "resourceName": "Vidhyadhar Nagar Municipal Multi-Purpose Hall",
    "requesterPurpose": "Seasonal Dengue & Vector-Borne Disease Prevention Taskforce",
    "organization": "Chief Medical & Health Officer (CMHO)",
    "department": "Department of Health & Family Welfare",
    "peopleCount": 40,
    "date": "Tomorrow",
    "startTime": "10:00 AM",
    "endTime": "01:00 PM",
    "duration": 3,
    "location": "Vidhyadhar Nagar, Jaipur",
    "district": "Jaipur",
    "requiredFacilities": {
      "projector": true,
      "airConditioned": true,
      "powerBackup": true,
      "drinkingWater": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 3,
    "priorityLabel": "Level 3: Public Health Statutory Program",
    "allocationStatus": "Active",
    "createdAt": "Today, 08:30 AM",
    "originalMatchScore": 93
  },
  {
    "allocationId": "ALLOC-2026-008",
    "resourceId": "ASSET-IND-15",
    "resourceName": "Govt. Boys Senior Secondary School Science Hall",
    "requesterPurpose": "District Master Teacher Workshop on Practical STEM Pedagogy",
    "organization": "SCERT Delhi",
    "department": "Directorate of Education, GNCTD",
    "peopleCount": 50,
    "date": "Tomorrow",
    "startTime": "10:00 AM",
    "endTime": "03:00 PM",
    "duration": 5,
    "location": "Dwarka Sector 6, Delhi",
    "district": "Delhi",
    "requiredFacilities": {
      "projector": true,
      "airConditioned": true,
      "powerBackup": true,
      "audioSystem": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 3,
    "priorityLabel": "Level 3: Teacher Training & Academic Program",
    "allocationStatus": "Active",
    "createdAt": "Yesterday, 05:00 PM",
    "originalMatchScore": 92
  },
  {
    "allocationId": "ALLOC-2026-009",
    "resourceId": "ASSET-IND-21",
    "resourceName": "Arera Colony Municipal Community Hall",
    "requesterPurpose": "Municipal Sanitation Worker Comprehensive Health Screening",
    "organization": "Health Department, BMC",
    "department": "Bhopal Municipal Corporation (BMC)",
    "peopleCount": 70,
    "date": "Tomorrow",
    "startTime": "09:30 AM",
    "endTime": "01:30 PM",
    "duration": 4,
    "location": "Arera Colony, Bhopal",
    "district": "Bhopal",
    "requiredFacilities": {
      "airConditioned": true,
      "wheelchairAccessible": true,
      "powerBackup": true,
      "drinkingWater": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 3,
    "priorityLabel": "Level 3: Municipal Occupational Health",
    "allocationStatus": "Active",
    "createdAt": "Yesterday, 03:30 PM",
    "originalMatchScore": 95
  },
  {
    "allocationId": "ALLOC-2026-010",
    "resourceId": "ASSET-IND-26",
    "resourceName": "Govt. Arts & Commerce College Seminar Hall",
    "requesterPurpose": "District MSME Credit Linkage & Mudra Loan Registration Summit",
    "organization": "District Industries Centre (DIC)",
    "department": "Department of Higher Education",
    "peopleCount": 110,
    "date": "Tomorrow",
    "startTime": "11:00 AM",
    "endTime": "03:30 PM",
    "duration": 4.5,
    "location": "Palasia, Indore",
    "district": "Indore",
    "requiredFacilities": {
      "projector": true,
      "airConditioned": true,
      "powerBackup": true,
      "audioSystem": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 2,
    "priorityLabel": "Level 2: Economic & Enterprise Development",
    "allocationStatus": "Active",
    "createdAt": "2 days ago",
    "originalMatchScore": 94
  },
  {
    "allocationId": "ALLOC-2026-011",
    "resourceId": "ASSET-IND-30",
    "resourceName": "Hazratganj Municipal Corporation Town Hall",
    "requesterPurpose": "Assembly By-Election Sector Officer & Master Trainer Briefing",
    "organization": "Office of Chief Electoral Officer, UP",
    "department": "Lucknow Municipal Corporation (LMC)",
    "peopleCount": 130,
    "date": "Tomorrow",
    "startTime": "10:00 AM",
    "endTime": "04:00 PM",
    "duration": 6,
    "location": "Hazratganj, Lucknow",
    "district": "Lucknow",
    "requiredFacilities": {
      "projector": true,
      "airConditioned": true,
      "powerBackup": true,
      "audioSystem": true
    },
    "accessibilityRequirements": true,
    "priorityLevel": 4,
    "priorityLabel": "Level 4: Election Statutory Requirement",
    "allocationStatus": "Active",
    "createdAt": "Today, 09:00 AM",
    "originalMatchScore": 96
  }
];

export const INITIAL_REALLOCATION_HISTORY: ReallocationHistoryItem[] = [
  {
    "id": "REALLOC-HIST-001",
    "originalResourceId": "ASSET-IND-02",
    "originalResourceName": "District Community Multi-Purpose Hall",
    "replacementResourceId": "ASSET-IND-10",
    "replacementResourceName": "Sanganer Gram Panchayat Community Hall",
    "displacedPurpose": "Ward Swachhta Volunteer Assembly",
    "incomingPurpose": "Statutory Assembly By-Election EVM Training",
    "reason": "Statutory election training requirement superseded routine community assembly with 3.5h overlap.",
    "priorityDifference": "+2 Tiers (Level 1 -> Level 3)",
    "date": "Yesterday",
    "time": "11:00 AM - 02:30 PM",
    "replacementMatchScore": 92,
    "status": "Reallocated",
    "reallocatedAt": "Yesterday, 10:45 AM"
  },
  {
    "id": "REALLOC-HIST-002",
    "originalResourceId": "ASSET-IND-04",
    "originalResourceName": "Sub-Divisional Sports Complex Gymnasium",
    "replacementResourceId": "ASSET-IND-38",
    "replacementResourceName": "Swargate District Sports Complex Hall",
    "displacedPurpose": "Inter-Club Table Tennis Friendly Match",
    "incomingPurpose": "State Youth Boxing Selection Trials",
    "reason": "Official state ranking tournament granted priority allocation with automated secondary venue swap.",
    "priorityDifference": "+1 Tier (Level 1 -> Level 2)",
    "date": "3 days ago",
    "time": "09:00 AM - 01:00 PM",
    "replacementMatchScore": 89,
    "status": "Reallocated",
    "reallocatedAt": "3 days ago, 04:15 PM"
  }
];
