\# Event Ticket Booking System



A full-stack web application for discovering events, booking tickets, and managing reservations. The platform provides separate user and administrator functionalities.



\## Technology Stack



\### Backend

\- Java

\- Spring Boot

\- Spring Security

\- Spring Data JPA

\- Hibernate

\- MySQL

\- JWT Authentication

\- Maven



\### Frontend

\- React.js

\- JavaScript

\- HTML5

\- CSS3



\### Additional Tools

\- Cloudinary for event poster uploads

\- JUnit 5 and Mockito for testing

\- Git and GitHub for version control



\## Features



\### User

\- User registration and login.

\- Browse upcoming events.

\- Search and filter events.

\- Book event tickets.

\- View personal bookings.

\- Cancel eligible bookings.



\### Admin

\- Admin authentication.

\- Create events.

\- Update event details.

\- Delete events.

\- Manage available seats.

\- Upload event posters.



\## Project Structure



```text

Event-Ticket-Booking-System/

├── EventTicketBookingSystem/

│   ├── src/

│   ├── pom.xml

│   └── mvnw

├── EventTicketBookingSystemUI/

│   ├── src/

│   ├── public/

│   └── package.json

├── screenshots/

├── prompts/

├── README.md

└── .gitignore

```



\## Setup Instructions



\### Backend



1\. Install Java 21 and MySQL.

2\. Configure database connection and required environment variables.

3\. Navigate to the backend directory.



```bash

cd EventTicketBookingSystem

```



4\. Build the application.



```bash

./mvnw clean package

```



5\. Run the application.



```bash

./mvnw spring-boot:run

```



\### Frontend



1\. Install Node.js and npm.

2\. Navigate to the frontend directory.



```bash

cd EventTicketBookingSystemUI

```



3\. Install dependencies.



```bash

npm install

```



4\. Start the development server.



```bash

npm run dev

```



\## Testing



Backend tests can be executed using:



```bash

./mvnw test

```



Include the actual test execution report in your submission.



\## Screenshots



Application screenshots will be available in the `screenshots/` directory.



\## My AI Usage



I used ChatGPT as an AI assistant during the development of this assessment.



\- Used AI assistance to understand requirements and plan the application structure.

\- Used AI to discuss REST API implementation and frontend integration.

\- Used AI assistance for debugging and resolving development errors.

\- Used AI to understand testing approaches and improve code quality.

\- Reviewed and adapted the suggestions while implementing the application.



\*\*Reflection:\*\*



AI assistance helped me understand problems faster, explore possible solutions, and improve my development workflow. I reviewed the suggested implementations and used them to support my learning and problem-solving process.



\## Author



Rajashree

