package hu.matchqueue.architecture;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** Checks the application's production code against the layering rules of ADR-0003. */
class ArchitectureTest {

    private static final String ROOT = "hu.matchqueue";

    private static JavaClasses classes;

    @BeforeAll
    static void importClasses() {
        classes = new ClassFileImporter()
                .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                .importPackages(ROOT);
    }

    @Test
    void domainDoesNotUseFrameworks() {
        ArchitectureRules.domainDoesNotUseFrameworks(ROOT).check(classes);
    }

    @Test
    void layersRespectDependencyDirection() {
        ArchitectureRules.layersRespectDependencyDirection(ROOT).check(classes);
    }

    @Test
    void appUsesOnlyCdiAndTransactions() {
        ArchitectureRules.appUsesOnlyCdiAndTransactions(ROOT).check(classes);
    }
}
