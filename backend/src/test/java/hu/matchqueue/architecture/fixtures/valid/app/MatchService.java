package hu.matchqueue.architecture.fixtures.valid.app;

/** Uses CDI types (allowed in app) without being an injectable bean, so that Quarkus tests don't pick it up. */
public class MatchService {
    jakarta.enterprise.inject.Instance<hu.matchqueue.architecture.fixtures.valid.domain.MatchRepository> repository;

    public hu.matchqueue.architecture.fixtures.valid.domain.Match current() {
        return repository.get().current();
    }
}
