package hu.matchqueue.infra.rest;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;

import io.quarkus.test.junit.QuarkusTest;
import org.junit.jupiter.api.Test;

/** The backend serves the built Vue app (via Quinoa), including deep links, but not for unknown API paths. */
@QuarkusTest
class FrontendServingTest {

    private static final String VUE_MOUNT_POINT = "<div id=\"app\"></div>";

    @Test
    void rootServesTheVueApp() {
        given().when().get("/")
                .then().statusCode(200).body(containsString(VUE_MOUNT_POINT));
    }

    @Test
    void deepLinkServesTheVueApp() {
        given().when().get("/admin/users")
                .then().statusCode(200).body(containsString(VUE_MOUNT_POINT));
    }

    @Test
    void unknownApiPathIsNotFound() {
        given().when().get("/api/does-not-exist")
                .then().statusCode(404).body(not(containsString(VUE_MOUNT_POINT)));
    }
}
