describe('Task Management - Add Task', () => {
  beforeEach(() => {
    // Visit the home page
    cy.visit('/')
    // Wait for hydration and tasks to load
    cy.contains('Design System Setup', { timeout: 10000 }).should('be.visible')
  })

  it('adds a new task successfully', () => {
    // 1. Click the "Add Task" button in the header
    cy.get('#header-add-task-btn').click()

    // 2. The modal should appear
    cy.get('#form-title').should('be.visible')

    // 3. Fill in the form
    const newTaskTitle = 'Test Adding a Cypress Task'
    const newTaskDesc = 'This is an end-to-end test task created by Cypress.'
    
    cy.get('#form-title').type(newTaskTitle)
    cy.get('#form-description').type(newTaskDesc)
    
    // Select Status "In Progress"
    cy.get('#form-status').select('In Progress')

    // Fill Due Date (tomorrow)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const dateString = tomorrow.toISOString().split('T')[0]
    cy.get('#form-due-date').type(dateString)

    // 4. Submit the form
    cy.get('#form-submit-btn').click()

    // 5. The modal should disappear (wait for it to not be visible)
    cy.get('#form-title').should('not.exist')

    // 6. Verify the task is in the list
    cy.contains(newTaskTitle).should('be.visible')
    cy.contains(newTaskDesc).should('be.visible')
  })
})
