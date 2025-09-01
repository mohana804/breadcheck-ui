/* eslint-disable no-undef */
describe('Login Page', () => {
    it('should allow the user to type into the username and password input', () => {
        // Visit the login page
        cy.visit('/auth/sign-in');

        cy.get('#email').should('exist');
        cy.get('#password').should('exist');

        // Enter username and password
        cy.get('#email').type('anay@qworks.ai');
        cy.get('#password').type('Welcome@2024');

        //Click login button
        cy.get('.ant-btn-primary').click();
        cy.wait(5000)

        // Verify login successfully and navigate to Dashboard page
        cy.url().should('include', '/dashboard/workshop')
    })
})