Feature: Create a voice agent
  As an agent builder
  I want to configure a voice agent
  So that it is ready to serve its intended purpose

  @e2e @agent-creation
  Scenario: Create the CareConnect appointment agent
    Given I am signed in to the agent builder
    When I create an agent using the "care-connect-uk" configuration
    Then the builder confirms the agent is ready
    And I can close the readiness confirmation
