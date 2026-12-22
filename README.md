
# Vessel Market Analytics

A full-stack maritime analytics platform designed to monitor
vessel performance, compare hire rates against market rates,
and support data-driven maritime business decisions.

## Project Overview

Vessel Market Analytics provides a centralized workspace for
office administrators and office users to manage and analyze
daily vessel market performance across geographical regions.

## Key Features

- Role-based authentication and authorization
- Office Admin and Office User access
- Daily market and hire rate data entry
- Individual vessel performance analysis
- Aggregated daily fleet performance
- Interactive analytics dashboard
- Vessel, region and date-range filters
- Historical market and hire rate trends
- Interactive chart date-range sliders
- HS code visibility restrictions
- Above-market and below-market performance analysis
- CSV report export
- Synthetic 30-day demonstration dataset
- Environment-based credential configuration

## Technology Stack

### Frontend

- React
- Vite
- Axios
- Recharts
- Lucide React
- CSS

### Backend

- Python
- Django
- Django REST Framework
- Simple JWT Authentication

### Database

- PostgreSQL

## System Architecture

React Frontend
      |
      | REST API / JWT Authentication
      |
Django REST Framework
      |
      | Django ORM
      |
PostgreSQL Database

## User Roles

| Feature | Office Admin | Office User |
|---|---|---|
| Login | Yes | Yes |
| View dashboard | Yes | Yes |
| Filter analytics | Yes | Yes |
| Individual vessel analysis | Yes | Yes |
| Aggregated performance | Yes | Yes |
| Export CSV reports | Yes | Yes |
| View individual HS codes | Yes | No |
| Enter market data | Yes | No |
| Modify data through API | Yes | No |

## Analytics Methodology

### Rate Difference

Rate Difference = Hire Rate - Market Rate

### Performance Percentage

Performance (%) =
((Hire Rate - Market Rate) / Market Rate) x 100

A zero market rate produces an unavailable percentage.

### Performance Classification

- Above Market: Hire Rate > Market Rate
- Below Market: Hire Rate < Market Rate
- At Market: Hire Rate = Market Rate

### Aggregated Performance

Daily hire and market rate sums are calculated across all
vessels while respecting region and date filters.

HS codes are excluded from aggregated analytics.

## Installation and Setup

### Prerequisites

- Python 3.11 or compatible version
- Node.js and npm
- PostgreSQL
- Git

### 1. Database Setup

Create a PostgreSQL database named:

    vessel_market_db

### 2. Backend Setup

Open a terminal in the backend directory.

    python -m venv venv

Activate the virtual environment on Windows:

    .\venv\Scripts\Activate.ps1

Install dependencies:

    pip install -r requirements.txt

Copy the environment template:

    Copy-Item .env.example .env

Update the .env file with your PostgreSQL credentials
and a unique Django secret key.

Generate a secret key using:

    python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"

Apply database migrations:

    python manage.py migrate

Create an administrator account:

    python manage.py createsuperuser

Start the backend server:

    python manage.py runserver

Backend URL:

    http://127.0.0.1:8000/

### 3. Initial Data Setup

Open the Django administration panel:

    http://127.0.0.1:8000/admin/

Log in using the administrator account.

Create vessels with HS codes and geographical regions.

Create an Office User account through Django administration.
Keep its staff and superuser permissions disabled.

### 4. Generate Demonstration Data

After creating vessels, regions and an administrator,
run the following command from the backend directory:

    python seed_demo_data.py

The script generates synthetic historical market records
for demonstration purposes without overwriting existing
matching records.

### 5. Frontend Setup

Open another terminal in the frontend directory.

    npm install
    npm run dev

Frontend URL:

    http://localhost:5173/

Log in using the administrator or Office User account.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/token/ | Obtain JWT tokens |
| POST | /api/token/refresh/ | Refresh access token |
| GET | /api/profile/ | User profile and role |
| GET | /api/vessels/ | Vessel information |
| GET | /api/regions/ | Market regions |
| GET | /api/performance/ | Daily performance records |
| POST | /api/performance/ | Admin data entry |
| GET | /api/performance/analytics/ | Dashboard analytics |

## Security

- JWT-based authentication
- Backend-enforced role-based permissions
- Restricted HS code visibility
- Database credential separation using environment variables
- Django ORM database access
- Input validation
- Duplicate daily record prevention
- Git exclusions for sensitive environment files

## Project Structure

    Vessel-Market-Analytics/
    |
    |-- backend/
    |   |-- market/
    |   |-- market_backend/
    |   |-- manage.py
    |   |-- requirements.txt
    |   |-- seed_demo_data.py
    |   |-- .env.example
    |
    |-- frontend/
    |   |-- src/
    |   |-- package.json
    |   |-- package-lock.json
    |
    |-- .gitignore
    |-- README.md

## Testing

Manual functionality checks include:

- Administrator and Office User authentication
- Role-based access restrictions
- Dashboard analytics
- Vessel, region and date filters
- Individual vessel performance
- Aggregated performance
- HS code visibility
- Interactive chart sliders
- Daily market data entry
- CSV report export
- Logout functionality

## Future Enhancements

- Live maritime market data integration
- Automated market data imports
- Advanced forecasting and predictive analytics
- Automated reporting
- Cloud deployment

## Data Disclaimer

The demonstration dataset contains synthetic market and
hire rates. It does not represent actual maritime market
prices or commercial vessel performance.

## Deployment Note

This project is configured for local development.
Production deployment requires additional configuration,
including HTTPS, production secrets, allowed hosts and
appropriate authentication settings.

## Conclusion

Vessel Market Analytics combines secure role-based access,
relational database management and interactive visualization
to deliver a practical maritime market intelligence solution.

Developed as a full-stack technical assessment project.
