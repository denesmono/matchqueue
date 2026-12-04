package hu.matchqueue.architecture;

import static com.tngtech.archunit.base.DescribedPredicate.not;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAnyPackage;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

import com.tngtech.archunit.lang.ArchRule;

/**
 * The layering rules of ADR-0003, parameterized by the root package so that they can be checked both against the
 * application and against the deliberately broken fixtures in {@code hu.matchqueue.architecture.fixtures}.
 */
final class ArchitectureRules {

    private ArchitectureRules() {
    }

    /** The domain must not use Quarkus, jOOQ or JAX-RS. */
    static ArchRule domainDoesNotUseFrameworks(String root) {
        return noClasses().that().resideInAPackage(root + ".domain..")
                .should().dependOnClassesThat().resideInAnyPackage("io.quarkus..", "org.jooq..", "jakarta.ws.rs..")
                .as("domain must not use Quarkus, jOOQ or JAX-RS")
                .allowEmptyShould(true);
    }

    /**
     * Domain is accessible by app and infra but accesses neither; app is accessible by infra only; nothing accesses
     * infra.
     */
    static ArchRule layersRespectDependencyDirection(String root) {
        return layeredArchitecture().consideringOnlyDependenciesInLayers()
                .withOptionalLayers(true)
                .layer("Domain").definedBy(root + ".domain..")
                .layer("App").definedBy(root + ".app..")
                .layer("Infra").definedBy(root + ".infra..")
                .whereLayer("Infra").mayNotBeAccessedByAnyLayer()
                .whereLayer("App").mayOnlyBeAccessedByLayers("Infra")
                .whereLayer("Domain").mayOnlyBeAccessedByLayers("App", "Infra");
    }

    /** The application layer may use CDI and jakarta.transaction, but no other framework API. */
    static ArchRule appUsesOnlyCdiAndTransactions(String root) {
        return noClasses().that().resideInAPackage(root + ".app..")
                .should().dependOnClassesThat(
                        resideInAnyPackage("io.quarkus..", "io.smallrye..", "io.vertx..", "org.jooq..", "jakarta..")
                                .and(not(resideInAnyPackage(
                                        "jakarta.inject..",
                                        "jakarta.enterprise..",
                                        "jakarta.annotation..",
                                        "jakarta.transaction.."))))
                .as("app may use only CDI and jakarta.transaction from the frameworks")
                .allowEmptyShould(true);
    }
}
