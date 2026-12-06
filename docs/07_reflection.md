# Reflection

## From first prompt to launch

The initial goal of this assignment was to develop a multilingual personal portfolio that presents my education, interests, current projects and professional plans. I wanted the website to represent my interests in game development, game design and 3D modelling rather than simply present a generic academic portfolio.

The first implementation provided a functional foundation, but several changes were necessary to make it more representative of me. I replaced outdated coursework descriptions with my current projects, including a survival game, a magic duel game, a Deadlock modification project and a collection of Blender assets. I also requested a brass-and-graphite colour palette instead of the original green design. This gave the website a more distinctive visual identity. Keeping the language controls visible was important because multilingual accessibility was a central requirement of the assignment.

## What I verified

Throughout development, I reviewed the generated website and provided feedback to the AI assistant rather than accepting its initial output without examination. I personally checked the published website, its navigation, language switching, contact links and visual appearance. I also confirmed that the email link opened a native email draft with the correct recipient and verified the secure HTTPS connection through Chrome's certificate viewer.

An independent participant tested the desktop website by locating the Education section, switching languages and navigating to Contact. This provided additional evidence that the interface was understandable to someone other than its developer.

Automated testing complemented these manual observations. Chromium and Firefox were used to verify responsive layouts, translation completeness, keyboard accessibility and error recovery. The automated width sweep helped identify navigation problems that were not immediately noticeable during ordinary browsing. These checks demonstrated why manual inspection and automated testing should be used together.

## Remaining limitations

One important lesson was that a functional website does not necessarily mean that the deployed version exactly matches the intended release. Although the hosted portfolio worked correctly, SHA-256 comparisons revealed differences between local and hosted files. The remaining favicon discrepancy demonstrated the importance of verifying deployment integrity rather than relying exclusively on visual inspection.

I also encountered command-line HTTPS connection failures despite Chrome confirming a secure connection. Instead of disabling certificate validation, browser-based verification was used as an alternative. The precise cause of the command-line failure remained unconfirmed. Final release verification also requires checking the tagged repository and completing any outstanding independent mobile testing.

## Next improvement

My next priority would be improving how the portfolio presents my game development and 3D modelling projects. The current descriptions communicate their purpose, but visitors would benefit from actual gameplay screenshots, development demonstrations and renders of completed Blender assets.

I would introduce project galleries with optimised images and meaningful alternative text while preserving the existing visual identity and multilingual functionality. I would evaluate this improvement through loading-performance measurements, responsive layout tests and independent-user feedback.

Overall, this assignment demonstrated that AI-assisted development is most effective when combined with clear requirements, human judgement, systematic testing and documented decisions. The AI assistant accelerated implementation and verification, but I remained responsible for evaluating its suggestions, approving changes and ensuring that the final website accurately represented my work.

