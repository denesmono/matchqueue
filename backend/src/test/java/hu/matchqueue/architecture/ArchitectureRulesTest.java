package hu.matchqueue.architecture;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.lang.ArchRule;
import java.util.function.Function;
import org.junit.jupiter.api.Test;

/**
 * Proves that each layering rule actually detects violations, using small fixture codebases in
 * {@code hu.matchqueue.architecture.fixtures}: one valid, and one per kind of violation.
 */
class ArchitectureRulesTest {

    private static final String FIXTURES = "hu.matchqueue.architecture.fixtures.";

    @Test
    void validCodebasePassesAllRules() {
        String root = FIXTURES + "valid";
        JavaClasses classes = importFixture(root);

        assertDoesNotThrow(() -> ArchitectureRules.domainDoesNotUseFrameworks(root).check(classes));
        assertDoesNotThrow(() -> ArchitectureRules.layersRespectDependencyDirection(root).check(classes));
        assertDoesNotThrow(() -> ArchitectureRules.appUsesOnlyCdiAndTransactions(root).check(classes));
    }

    @Test
    void domainUsingQuarkusIsRejected() {
        assertViolation("domainusesquarkus", ArchitectureRules::domainDoesNotUseFrameworks);
    }

    @Test
    void domainUsingJooqIsRejected() {
        assertViolation("domainusesjooq", ArchitectureRules::domainDoesNotUseFrameworks);
    }

    @Test
    void domainUsingJaxRsIsRejected() {
        assertViolation("domainusesjaxrs", ArchitectureRules::domainDoesNotUseFrameworks);
    }

    @Test
    void domainAccessingAppIsRejected() {
        assertViolation("domainaccessesapp", ArchitectureRules::layersRespectDependencyDirection);
    }

    @Test
    void domainAccessingInfraIsRejected() {
        assertViolation("domainaccessesinfra", ArchitectureRules::layersRespectDependencyDirection);
    }

    @Test
    void appAccessingInfraIsRejected() {
        assertViolation("appaccessesinfra", ArchitectureRules::layersRespectDependencyDirection);
    }

    @Test
    void appUsingJaxRsIsRejected() {
        assertViolation("appusesjaxrs", ArchitectureRules::appUsesOnlyCdiAndTransactions);
    }

    @Test
    void appUsingJooqIsRejected() {
        assertViolation("appusesjooq", ArchitectureRules::appUsesOnlyCdiAndTransactions);
    }

    @Test
    void appUsingQuarkusIsRejected() {
        assertViolation("appusesquarkus", ArchitectureRules::appUsesOnlyCdiAndTransactions);
    }

    private static void assertViolation(String fixture, Function<String, ArchRule> rule) {
        String root = FIXTURES + fixture;
        JavaClasses classes = importFixture(root);
        assertThrows(AssertionError.class, () -> rule.apply(root).check(classes));
    }

    private static JavaClasses importFixture(String root) {
        return new ClassFileImporter().importPackages(root);
    }
}
