package hu.matchqueue.architecture.fixtures.valid.infra.persistence;

public class JooqMatchRepository implements hu.matchqueue.architecture.fixtures.valid.domain.MatchRepository {
    org.jooq.DSLContext dsl;

    @Override
    public hu.matchqueue.architecture.fixtures.valid.domain.Match current() {
        return null;
    }
}
